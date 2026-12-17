import AppKit
import CoreText
import SwiftUI

enum PlayerMotion {
    static let trackDuration = 0.26
    static let artworkDuration = 0.18
    static var isReduced: Bool { NSWorkspace.shared.accessibilityDisplayShouldReduceMotion }

    static func ease(_ progress: Double) -> Double {
        let t = min(1, max(0, progress))
        return t * t * (3 - 2 * t)
    }
}

extension Track {
    var visualIdentity: String { id.isEmpty ? "\(title)\n\(artist)" : id }
}

enum Display: Equatable {
    case track(Track, Playback)
    case closed, idle, denied, unavailable

    var trackIdentity: String? {
        if case .track(let track, _) = self { return track.visualIdentity }
        return nil
    }

    var message: String {
        switch self {
        case .track(_, let playback): return playback.label
        case .closed: return "Spotify tidak berjalan"
        case .idle: return "Tidak ada lagu yang diputar"
        case .denied: return "Izin Automation ditolak"
        case .unavailable: return "Informasi Spotify belum tersedia"
        }
    }

    var detail: String {
        switch self {
        case .track: return ""
        case .closed: return "Buka Spotify Desktop untuk melihat lagu yang diputar."
        case .idle: return "Putar lagu di Spotify Desktop untuk mulai."
        case .denied: return "Izinkan Playing Now mengakses Spotify di System Settings → Privacy & Security → Automation."
        case .unavailable: return "Playing Now akan mencoba membaca Spotify lagi."
        }
    }
}

struct StatusLabel: Equatable {
    private static let regularFont = NSFont.systemFont(ofSize: 13, weight: .regular)
    private static let titleFont = NSFont.systemFont(ofSize: 13, weight: .semibold)
    private static let separator = " — "
    private static let coverSize = 18.0
    private static let leadingPadding = 8.0
    private static let titleOffset = leadingPadding + coverSize + 6
    private static let trailingPadding = leadingPadding

    let title: String
    let artist: String
    let artwork: Artwork?

    static func == (lhs: Self, rhs: Self) -> Bool {
        lhs.title == rhs.title && lhs.artist == rhs.artist && lhs.artwork === rhs.artwork
    }

    var color: AlbumSwatch { artwork?.color ?? .neutral }
    var text: String { artist.isEmpty ? title : title + Self.separator + artist }

    var width: CGFloat {
        let titleLine = CTLineCreateWithAttributedString(styledTitle(color: .black))
        let titleWidth = CTLineGetTypographicBounds(titleLine, nil, nil, nil)
        return min(162, max(56, ceil(titleWidth) + Self.titleOffset + Self.trailingPadding))
    }

    private var textWidth: CGFloat { CGFloat(CTLineGetTypographicBounds(makeTrackLine(color: .black), nil, nil, nil)) }

    func overflow(in width: CGFloat) -> CGFloat {
        let extra = ceil(textWidth) - (width - Self.titleOffset - Self.trailingPadding)
        return extra > 0 ? extra + 7 : 0
    }

    static func image(
        to target: Self, from source: Self? = nil, progress: Double = 1, trackChanged: Bool = false,
        startWidth: CGFloat? = nil, startColor: AlbumSwatch? = nil, fixedWidth: CGFloat? = nil,
        targetWidth: CGFloat? = nil, drawsText: Bool = true
    ) -> NSImage {
        let eased = PlayerMotion.ease(progress)
        let width: CGFloat
        if let fixedWidth {
            width = fixedWidth
        } else {
            let finalWidth = targetWidth ?? target.width
            let initialWidth = startWidth ?? source?.width ?? finalWidth
            width = initialWidth + (finalWidth - initialWidth) * eased
        }
        let size = NSSize(width: width.rounded(), height: 24)
        return NSImage(size: size, flipped: false) { bounds in
            guard let context = NSGraphicsContext.current?.cgContext else { return false }
            let color = (startColor ?? source?.color ?? target.color).mixed(with: target.color, fraction: eased)
            let foreground = color.foreground

            let radius = bounds.height / 2
            let capsule = NSBezierPath(roundedRect: bounds, xRadius: radius, yRadius: radius)
            color.nsColor.setFill()
            capsule.fill()

            context.saveGState()
            capsule.addClip()
            if let source, trackChanged {
                source.drawCover(in: bounds, foreground: foreground, offset: 4 * eased, opacity: 1 - eased)
                target.drawCover(in: bounds, foreground: foreground, offset: -4 * (1 - eased), opacity: eased)
                target.drawText(in: bounds, foreground: foreground, opacity: 0.8 + 0.2 * eased)
            } else {
                if let source, source.artwork !== target.artwork {
                    source.drawCover(in: bounds, foreground: foreground, offset: 0, opacity: 1 - eased)
                    target.drawCover(in: bounds, foreground: foreground, offset: 0, opacity: eased)
                } else {
                    target.drawCover(in: bounds, foreground: foreground, offset: 0, opacity: 1)
                }
                if drawsText { target.drawText(in: bounds, foreground: foreground, opacity: 1) }
            }
            context.restoreGState()
            return true
        }
    }

    /// Draw the tiny status-item bitmap from pre-shaped text and a cached backplate.
    /// The public status button still owns its view, hit testing and native highlight.
    struct MotionFrames {
        let label: StatusLabel
        let size: NSSize
        let background: NSImage
        let fullLine: CTLine
        let staticLine: CTLine

        init(label: StatusLabel, width: CGFloat) {
            self.label = label
            size = NSSize(width: width, height: 24)
            background = StatusLabel.image(to: label, fixedWidth: width, drawsText: false)
            background.cacheMode = .always
            let foreground = label.color.foreground
            let available = width - StatusLabel.titleOffset - StatusLabel.trailingPadding
            fullLine = label.makeTrackLine(color: foreground)
            staticLine = label.makeStaticLine(fullLine: fullLine, available: available, color: foreground)
        }

        func image(_ cycle: CapsuleCycle) -> NSImage {
            NSImage(size: size, flipped: false) { bounds in
                background.draw(in: bounds)
                label.drawText(in: bounds, foreground: .clear, opacity: cycle.staticOpacity, prepared: staticLine)
                label.drawText(in: bounds, foreground: .clear, opacity: cycle.marqueeOpacity,
                               scroll: cycle.scroll, prepared: fullLine)
                return true
            }
        }
    }

    private func drawCover(in bounds: NSRect, foreground: NSColor, offset: Double, opacity: Double) {
        guard opacity > 0 else { return }
        let size = Self.coverSize
        let rect = NSRect(x: bounds.minX + Self.leadingPadding + offset, y: bounds.midY - size / 2,
                          width: size, height: size)
        NSGraphicsContext.saveGraphicsState()
        if let artwork {
            NSBezierPath(roundedRect: rect, xRadius: 4, yRadius: 4).addClip()
            artwork.image.draw(in: rect, from: .zero, operation: .sourceOver, fraction: opacity)
        } else if let note = NSImage(systemSymbolName: "music.note", accessibilityDescription: nil)?
            .withSymbolConfiguration(.init(pointSize: 12, weight: .medium)
                .applying(.init(paletteColors: [foreground]))) {
            note.draw(at: NSPoint(x: rect.midX - note.size.width / 2, y: rect.midY - note.size.height / 2),
                      from: .zero, operation: .sourceOver, fraction: opacity)
        }
        NSGraphicsContext.restoreGraphicsState()
    }

    private func makeTrackLine(color: NSColor) -> CTLine {
        let line = NSMutableAttributedString(attributedString: styledTitle(color: color))
        if !artist.isEmpty {
            line.append(NSAttributedString(string: Self.separator, attributes: [
                .font: Self.regularFont, .foregroundColor: color.withAlphaComponent(0.72)
            ]))
            line.append(NSAttributedString(string: artist, attributes: [
                .font: Self.regularFont, .foregroundColor: color
            ]))
        }
        return CTLineCreateWithAttributedString(line)
    }

    private func styledTitle(color: NSColor) -> NSAttributedString {
        NSAttributedString(string: title, attributes: [.font: Self.titleFont, .foregroundColor: color])
    }

    private func makeStaticLine(fullLine: CTLine, available: CGFloat, color: NSColor) -> CTLine {
        if CTLineGetTypographicBounds(fullLine, nil, nil, nil) <= available { return fullLine }
        // Keep the artist and its separator together. Both still appear in the marquee.
        let title = CTLineCreateWithAttributedString(styledTitle(color: color))
        if CTLineGetTypographicBounds(title, nil, nil, nil) <= available { return title }
        let ellipsis = CTLineCreateWithAttributedString(NSAttributedString(string: "…", attributes: [
            .font: Self.titleFont, .foregroundColor: color
        ]))
        return CTLineCreateTruncatedLine(title, available, .end, ellipsis) ?? ellipsis
    }

    private func drawText(in bounds: NSRect, foreground: NSColor, opacity: Double,
                          scroll: CGFloat? = nil, prepared: CTLine? = nil) {
        let available = bounds.width - Self.titleOffset - Self.trailingPadding
        guard available > 0, opacity > 0, let context = NSGraphicsContext.current?.cgContext else { return }
        let font = Self.regularFont
        let line = prepared ?? makeTrackLine(color: foreground)
        let drawnLine = prepared != nil || scroll != nil ? line : makeStaticLine(fullLine: line, available: available, color: foreground)
        let leading = bounds.minX + Self.titleOffset
        context.saveGState()
        defer { context.restoreGState() }
        context.setAlpha(opacity)
        if scroll != nil {
            context.clip(to: CGRect(x: leading, y: bounds.minY, width: available, height: bounds.height))
            context.beginTransparencyLayer(auxiliaryInfo: nil)
        }
        context.textPosition = CGPoint(x: leading - (scroll ?? 0),
                                       y: bounds.midY - (font.ascender + font.descender) / 2)
        CTLineDraw(drawnLine, context)
        if scroll != nil {
            if let gradient = Self.textFade {
                context.setBlendMode(.destinationIn)
                context.drawLinearGradient(gradient, start: CGPoint(x: leading, y: 0),
                                           end: CGPoint(x: leading + available, y: 0), options: [])
            }
            context.endTransparencyLayer()
        }
    }

    private static let textFade = CGGradient(colorsSpace: CGColorSpaceCreateDeviceGray(), colors: [
        CGColor(gray: 0, alpha: 0), CGColor(gray: 0, alpha: 1),
        CGColor(gray: 0, alpha: 1), CGColor(gray: 0, alpha: 0)
    ] as CFArray, locations: [0, 0.06, 0.94, 1])
}

struct FloatingControls {
    let docking: Bool
    let beginDrag: () -> Void
    let dock: () -> Void
}

struct NowPlayingPanel: View {
    let display: Display
    let artwork: Artwork?
    let position: PlaybackPosition?
    let perform: (PlaybackCommand) -> Void
    var floating: FloatingControls? = nil
    var availableWidth: CGFloat = 260
    var arrowCenter: CGFloat? = nil
    static let arrowHeight: CGFloat = 9
    static let shadowInset: CGFloat = 18

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency

    var body: some View {
        let color = artwork?.color ?? .neutral
        AlbumSurface(color: color, content: contents)
            .animation(reduceMotion ? nil : .easeInOut(duration: PlayerMotion.trackDuration), value: color)
    }

    private func contents(color: AlbumSwatch) -> some View {
        let foreground = Color(nsColor: color.foreground)
        return playbackColumn(color: color)
        .frame(width: playbackWidth)
        .fixedSize(horizontal: true, vertical: true)
        .padding(14)
        .padding(.top, arrowCenter == nil ? 0 : Self.arrowHeight)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .foregroundStyle(foreground)
        .tint(foreground)
        .background {
            PlayerOutline(radius: surfaceRadius, arrowCenter: arrowCenter)
                .fill(color.color)
                .shadow(color: .black.opacity(arrowCenter == nil ? 0 : (color.foreground == .black ? 0.14 : 0.24)),
                        radius: 7, x: 0, y: 3)
                .allowsHitTesting(false)
        }
        .overlay {
            if let floating {
                RoundedRectangle(cornerRadius: surfaceRadius, style: .continuous)
                    .strokeBorder(foreground.opacity(floating.docking ? 0.85 : 0), lineWidth: 2)
                    .animation(reduceMotion ? nil : .easeOut(duration: 0.14), value: floating.docking)
                    .allowsHitTesting(false)
            }
        }
        .contextMenu {
            if let floating { Button("Kembali ke Menu Bar", action: floating.dock) }
        }
        // Only the transparent shadow margin grows; the panel content keeps its size.
        .padding(.horizontal, arrowCenter == nil ? 0 : Self.shadowInset)
        .padding(.bottom, arrowCenter == nil ? 0 : Self.shadowInset)
    }

    private var surfaceRadius: CGFloat { floating == nil ? 16 : 20 }

    private var playbackWidth: CGFloat {
        max(1, min(availableWidth - 28, 200))
    }

    private func playbackColumn(color: AlbumSwatch) -> some View {
        let foreground = Color(nsColor: color.foreground)
        return VStack(spacing: 8) {
            if case .track(let track, let playback) = display {
                VStack(alignment: .leading, spacing: 12) {
                    cover(foreground: foreground)
                    ZStack(alignment: .leading) {
                        VStack(alignment: .leading, spacing: 3) {
                            Text(track.title)
                                .font(.system(size: 15, weight: .semibold))
                                .lineLimit(1)
                            Text(track.artist.isEmpty ? " " : track.artist)
                                .font(.system(size: 12, weight: .medium))
                                .opacity(0.74)
                                .lineLimit(1)
                        }
                        .id(track.visualIdentity)
                        .transition(reduceMotion ? .identity : .opacity)
                    }
                    .animation(reduceMotion ? nil : .easeInOut(duration: PlayerMotion.trackDuration), value: track.visualIdentity)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .multilineTextAlignment(.leading)
                .contentShape(Rectangle())
                .gesture(headerDrag, including: floating == nil ? .none : .gesture)

                PlaybackProgress(track: track, playback: playback, position: position, foreground: foreground) {
                    perform(.seek($0, trackID: track.id))
                }
                .id(track.visualIdentity)

                HStack(spacing: 14) {
                    control("backward.fill", label: "Lagu sebelumnya", command: .previous)
                    GlassButton(reduceTransparency: reduceTransparency, color: color) {
                        control(playback == .playing ? "pause.fill" : "play.fill",
                                label: playback == .playing ? "Jeda" : "Putar", command: .toggle, primary: true)
                    }
                    control("forward.fill", label: "Lagu berikutnya", command: .next)
                }
            } else {
                VStack(spacing: 10) {
                    Image(systemName: "music.note").font(.system(size: 26)).accessibilityHidden(true)
                    VStack(spacing: 5) {
                        Text(display.message).font(.headline)
                        Text(display.detail).font(.subheadline).opacity(0.78)
                    }
                }
                .contentShape(Rectangle())
                .gesture(headerDrag, including: floating == nil ? .none : .gesture)
            }
        }
        .multilineTextAlignment(.center)
        .fixedSize(horizontal: false, vertical: true)
    }

    private var headerDrag: some Gesture {
        DragGesture(minimumDistance: 4, coordinateSpace: .global)
            .onChanged { _ in floating?.beginDrag() }
    }

    private func cover(foreground: Color) -> some View {
        let identity = artwork.map(ObjectIdentifier.init)
        return ZStack {
            Group {
                if let artwork {
                    Image(nsImage: artwork.image).resizable().aspectRatio(contentMode: .fit)
                } else {
                    ZStack {
                        RoundedRectangle(cornerRadius: 10, style: .continuous)
                            .fill(foreground.opacity(0.10))
                        Image(systemName: "music.note").font(.system(size: 30)).opacity(0.85)
                    }
                }
            }
            .id(identity)
            .transition(reduceMotion ? .identity : .opacity)
        }
        .frame(width: playbackWidth, height: playbackWidth)
        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
        .overlay {
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .strokeBorder(.white.opacity(0.16), lineWidth: 0.6)
        }
        .shadow(color: .black.opacity(0.20), radius: 8, y: 4)
        .animation(reduceMotion ? nil : .easeInOut(duration: PlayerMotion.artworkDuration), value: identity)
        .accessibilityHidden(true)
    }

    private func control(_ symbol: String, label: String, command: PlaybackCommand, primary: Bool = false) -> some View {
        Button { perform(command) } label: {
            Image(systemName: symbol)
                .font(.system(size: primary ? 19 : 14, weight: .semibold))
                .frame(width: primary ? 42 : 34, height: primary ? 42 : 34)
                .contentShape(Circle())
        }
        .buttonStyle(TransportButtonStyle())
        .accessibilityLabel(label)
        .help(label)
    }
}

struct PlayerOutline: Shape {
    let radius: CGFloat
    let arrowCenter: CGFloat?

    func path(in rect: CGRect) -> Path {
        guard let arrowCenter else { return RoundedRectangle(cornerRadius: radius).path(in: rect) }
        let left = rect.minX, right = rect.maxX, bottom = rect.maxY
        let tip = rect.minY, top = tip + NowPlayingPanel.arrowHeight
        let x = rect.minX + arrowCenter
        return Path { path in
            path.move(to: CGPoint(x: left + radius, y: top))
            path.addLine(to: CGPoint(x: x - 14, y: top))
            path.addQuadCurve(to: CGPoint(x: x - 8, y: top - 2), control: CGPoint(x: x - 10, y: top))
            path.addLine(to: CGPoint(x: x - 3, y: tip + 1))
            path.addQuadCurve(to: CGPoint(x: x + 3, y: tip + 1), control: CGPoint(x: x, y: tip - 1))
            path.addLine(to: CGPoint(x: x + 8, y: top - 2))
            path.addQuadCurve(to: CGPoint(x: x + 14, y: top), control: CGPoint(x: x + 10, y: top))
            path.addLine(to: CGPoint(x: right - radius, y: top))
            path.addQuadCurve(to: CGPoint(x: right, y: top + radius), control: CGPoint(x: right, y: top))
            path.addLine(to: CGPoint(x: right, y: bottom - radius))
            path.addQuadCurve(to: CGPoint(x: right - radius, y: bottom), control: CGPoint(x: right, y: bottom))
            path.addLine(to: CGPoint(x: left + radius, y: bottom))
            path.addQuadCurve(to: CGPoint(x: left, y: bottom - radius), control: CGPoint(x: left, y: bottom))
            path.addLine(to: CGPoint(x: left, y: top + radius))
            path.addQuadCurve(to: CGPoint(x: left + radius, y: top), control: CGPoint(x: left, y: top))
            path.closeSubpath()
        }
    }
}

private struct TransportButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .background(.white.opacity(configuration.isPressed ? 0.15 : 0), in: Circle())
            .opacity(configuration.isPressed ? 0.76 : 1)
    }
}

private struct PlaybackProgress: View {
    let track: Track
    let playback: Playback
    let position: PlaybackPosition?
    let foreground: Color
    let seek: (TimeInterval) -> Void

    @State private var isEditing = false
    @State private var proposedPosition: TimeInterval?
    @State private var hovering = false
    @FocusState private var sliderFocused: Bool

    var body: some View {
        TimelineView(.animation(minimumInterval: 0.33, paused: playback != .playing || position == nil)) { _ in
            let duration = track.duration ?? 1
            let elapsed = position?.elapsed(at: ProcessInfo.processInfo.systemUptime,
                                            playing: playback == .playing, duration: duration) ?? 0
            let shown = proposedPosition ?? elapsed
            VStack(spacing: 2) {
                Slider(value: Binding(
                    get: { shown },
                    set: { value in
                        if isEditing { proposedPosition = value }
                        else { seek(value) }
                    }
                ), in: 0...duration, onEditingChanged: { editing in
                    isEditing = editing
                    if !editing, let proposedPosition {
                        seek(proposedPosition)
                        self.proposedPosition = nil
                    }
                })
                .controlSize(.mini)
                .focused($sliderFocused)
                .disabled(track.id.isEmpty || track.duration == nil || position == nil)
                .accessibilityLabel("Posisi pemutaran")
                .accessibilityValue(position == nil ? "--:--" : time(shown))
                .opacity(sliderFocused ? 1 : 0.01)
                // Compensate for the native thumb inset without shrinking the seek target.
                .padding(.horizontal, -7)
                .overlay {
                    if !sliderFocused {
                        progressTrack(fraction: shown / duration)
                            .allowsHitTesting(false)
                            .accessibilityHidden(true)
                    }
                }
                .frame(minHeight: 20)
                .onHover { hovering = $0 }

                HStack {
                    Text(position == nil ? "--:--" : time(shown))
                    Spacer()
                    Text(track.duration.map(time) ?? "--:--")
                }
                .font(.system(size: 10, weight: .medium).monospacedDigit())
                .opacity(0.66)
            }
        }
    }

    private func progressTrack(fraction: Double) -> some View {
        GeometryReader { geometry in
            let width = geometry.size.width
            let filled = width * min(1, max(0, fraction))
            ZStack(alignment: .leading) {
                Capsule().fill(foreground.opacity(0.23)).frame(width: width, height: 3)
                Capsule().fill(foreground.opacity(0.82)).frame(width: filled, height: 3)
                if position != nil, hovering || isEditing {
                    Circle().fill(foreground).frame(width: 7, height: 7).offset(x: filled - 3.5)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .center)
        }
    }

    private func time(_ seconds: TimeInterval) -> String {
        let wholeSeconds = Int(seconds.rounded(.down))
        return String(format: "%d:%02d", wholeSeconds / 60, wholeSeconds % 60)
    }
}
