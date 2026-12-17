import Carbon
import Foundation

enum Playback: Equatable, Sendable {
    case playing, paused

    var label: String { self == .playing ? "Sedang diputar" : "Dijeda" }
}

struct Track: Equatable, Sendable {
    let id: String
    let title: String
    let artist: String
    let artworkURL: URL?
    let duration: TimeInterval?
}

struct PlaybackPosition: Equatable, Sendable {
    let seconds: TimeInterval
    let uptime: TimeInterval

    func elapsed(at now: TimeInterval, playing: Bool, duration: TimeInterval) -> TimeInterval {
        min(duration, seconds + (playing ? max(0, now - uptime) : 0))
    }
}

enum PlaybackCommand: Sendable {
    case previous, toggle, next
    case setPlayback(Playback)
    case seek(TimeInterval, trackID: String)
}

enum SpotifyReading: Equatable, Sendable {
    case track(Track, Playback, PlaybackPosition?)
    case idle, pausedWithoutTrack, changedDuringRead, permissionDenied, unavailable
}

final class SpotifyReader: Sendable {
    static let bundleID = "com.spotify.client"
    private let queue = DispatchQueue(label: "local.playingnow.spotify", qos: .utility)

    func read(pid: pid_t, previousTrack: Track?, includePosition: Bool) async -> SpotifyReading {
        await withCheckedContinuation { continuation in
            queue.async {
                continuation.resume(returning: Self.readSnapshot(
                    pid: pid, previousTrack: previousTrack, includePosition: includePosition
                ))
            }
        }
    }

    func perform(_ command: PlaybackCommand, pid: pid_t) async throws {
        try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
            queue.async {
                continuation.resume(with: Result { try Self.send(command, pid: pid) })
            }
        }
    }

    private static func readSnapshot(pid: pid_t, previousTrack: Track?, includePosition: Bool) -> SpotifyReading {
        let target = NSAppleEventDescriptor(processIdentifier: pid)
        var playback: Playback?
        do {
            let state = try get("pPlS", target: target).enumCodeValue
            let readingPlayback: Playback
            switch state {
            case code("kPSP"): readingPlayback = .playing
            case code("kPSp"): readingPlayback = .paused
            case code("kPSS"): return .idle
            default: return .unavailable
            }
            playback = readingPlayback

            // Four-character property codes come from the installed Spotify.sdef.
            let currentTrack = property("pTrk", of: .null())
            let id = try get("ID  ", of: currentTrack, target: target).stringValue ?? ""
            let track: Track
            if !id.isEmpty, let previousTrack, previousTrack.id == id, previousTrack.artworkURL != nil {
                if !includePosition { return .track(previousTrack, readingPlayback, nil) }
                track = previousTrack
            } else {
                guard let title = try get("pnam", of: currentTrack, target: target).stringValue,
                      !title.isEmpty else {
                    return playback == .paused ? .pausedWithoutTrack : .unavailable
                }
                let artist = try optionalProperty("pArt", of: currentTrack, target: target)?.stringValue ?? ""
                let address = try optionalProperty("aUrl", of: currentTrack, target: target)?.stringValue
                let url = address.flatMap { URL(string: $0) }
                let artworkURL = url?.scheme?.lowercased() == "https" && url?.host != nil ? url : nil
                // Spotify Desktop returns milliseconds here, but player position is in seconds.
                let milliseconds = try optionalProperty("pDur", of: currentTrack, target: target)?.int32Value ?? 0
                track = Track(id: id, title: title, artist: artist, artworkURL: artworkURL,
                              duration: milliseconds > 0 ? Double(milliseconds) / 1000 : nil)
            }
            let position = includePosition ? try readPosition(target: target) : nil

            // The object specifier refers to the current song at the time of each event.
            // Reject a batch if a skip or state transition happened while collecting its fields.
            let finalID = try get("ID  ", of: currentTrack, target: target).stringValue ?? ""
            let finalState = try get("pPlS", target: target).enumCodeValue
            guard id == finalID, state == finalState else {
                return .changedDuringRead
            }
            return .track(track, readingPlayback, position)
        } catch let error as NSError {
            switch error.code {
            case -1743: return .permissionDenied
            case -1728, -1701: return playback == .paused ? .pausedWithoutTrack : .idle
            default: return .unavailable
            }
        }
    }

    private static func readPosition(target: NSAppleEventDescriptor) throws -> PlaybackPosition? {
        guard let value = try optionalProperty("pPos", of: .null(), target: target),
              value.descriptorType != typeNull, value.descriptorType != typeType else { return nil }
        let seconds = value.doubleValue
        guard seconds.isFinite, seconds >= 0 else { return nil }
        return PlaybackPosition(seconds: seconds, uptime: ProcessInfo.processInfo.systemUptime)
    }

    private static func send(_ command: PlaybackCommand, pid: pid_t) throws {
        let target = NSAppleEventDescriptor(processIdentifier: pid)
        switch command {
        case .seek(let seconds, let trackID):
            guard seconds.isFinite, seconds >= 0, !trackID.isEmpty,
                  try get("ID  ", of: property("pTrk", of: .null()), target: target).stringValue == trackID else { return }
            let event = makeEvent(eventClass: AEEventClass(kAECoreSuite), eventID: AEEventID(kAESetData), target: target)
            event.setParam(property("pPos", of: .null()), forKeyword: AEKeyword(keyDirectObject))
            event.setParam(NSAppleEventDescriptor(double: seconds), forKeyword: AEKeyword(keyAEData))
            _ = try send(event)
        case .previous, .toggle, .next, .setPlayback:
            let eventID: UInt32
            switch command {
            case .previous: eventID = code("Prev")
            case .toggle: eventID = code("PlPs")
            case .setPlayback(let playback): eventID = code(playback == .playing ? "Play" : "Paus")
            case .next: eventID = code("Next")
            case .seek: return
            }
            _ = try send(makeEvent(eventClass: code("spfy"), eventID: eventID, target: target))
        }
    }

    private static func optionalProperty(
        _ name: String, of container: NSAppleEventDescriptor, target: NSAppleEventDescriptor
    ) throws -> NSAppleEventDescriptor? {
        do {
            return try get(name, of: container, target: target)
        } catch let error as NSError where [-1728, -1701, -10000].contains(error.code) {
            return nil
        }
    }

    private static func get(
        _ name: String, of container: NSAppleEventDescriptor = .null(), target: NSAppleEventDescriptor
    ) throws -> NSAppleEventDescriptor {
        let event = makeEvent(eventClass: AEEventClass(kAECoreSuite), eventID: AEEventID(kAEGetData), target: target)
        event.setParam(property(name, of: container), forKeyword: AEKeyword(keyDirectObject))
        let reply = try send(event)
        guard let value = reply.paramDescriptor(forKeyword: AEKeyword(keyDirectObject)) else {
            throw NSError(domain: NSOSStatusErrorDomain, code: -1701)
        }
        return value
    }

    private static func makeEvent(
        eventClass: AEEventClass, eventID: AEEventID, target: NSAppleEventDescriptor
    ) -> NSAppleEventDescriptor {
        NSAppleEventDescriptor(eventClass: eventClass, eventID: eventID, targetDescriptor: target,
                              returnID: AEReturnID(kAutoGenerateReturnID), transactionID: AETransactionID(kAnyTransactionID))
    }

    private static func send(_ event: NSAppleEventDescriptor) throws -> NSAppleEventDescriptor {
        let reply = try event.sendEvent(options: [.waitForReply], timeout: 2)
        let error = reply.paramDescriptor(forKeyword: AEKeyword(keyErrorNumber))?.int32Value ?? 0
        if error != 0 { throw NSError(domain: NSOSStatusErrorDomain, code: Int(error)) }
        return reply
    }

    private static func property(_ name: String, of container: NSAppleEventDescriptor) -> NSAppleEventDescriptor {
        let record = NSAppleEventDescriptor.record()
        record.setDescriptor(NSAppleEventDescriptor(typeCode: AEKeyword(typeProperty)), forKeyword: AEKeyword(keyAEDesiredClass))
        record.setDescriptor(NSAppleEventDescriptor(enumCode: AEKeyword(formPropertyID)), forKeyword: AEKeyword(keyAEKeyForm))
        record.setDescriptor(NSAppleEventDescriptor(typeCode: code(name)), forKeyword: AEKeyword(keyAEKeyData))
        record.setDescriptor(container, forKeyword: AEKeyword(keyAEContainer))
        return record.coerce(toDescriptorType: DescType(typeObjectSpecifier))!
    }

    private static func code(_ string: String) -> UInt32 {
        string.utf8.reduce(0) { ($0 << 8) | UInt32($1) }
    }
}
