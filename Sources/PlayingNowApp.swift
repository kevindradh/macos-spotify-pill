import AppKit
import QuartzCore
import SwiftUI

@MainActor
private final class PlayerPanel: NSPanel {
    var dismiss: (() -> Void)?
    override var canBecomeKey: Bool { true }
    override func cancelOperation(_ sender: Any?) { dismiss?() }
}

@MainActor
final class PlayingNowApp: NSObject, NSApplicationDelegate, NSWindowDelegate {
    private let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
    private let panel = PlayerPanel(contentRect: .zero, styleMask: [.borderless, .nonactivatingPanel],
                                    backing: .buffered, defer: true)
    private let anchoredPanel = PlayerPanel(contentRect: .zero, styleMask: [.borderless, .nonactivatingPanel],
                                            backing: .buffered, defer: true)
    private var anchoredOpen = false
    private var anchoredRevision = 0
    private var arrowCenter: CGFloat = 114
    private var localOutsideMonitor: Any?
    private var globalOutsideMonitor: Any?
    private let spotify = SpotifyReader()
    private let cache = NSCache<NSURL, Artwork>()

    private var display: Display = .closed
    private var artwork: Artwork?
    private var artworkURL: URL?
    private var artworkTask: Task<Void, Never>?
    private var retryArtworkAfter = 0.0
    private var artworkGeneration = 0

    private var timer: Timer?
    private var reading = false
    private var spotifyPID: pid_t?
    private var readFailures = 0
    private var position: PlaybackPosition?
    private var commandTask: Task<Void, Never>?
    private var commandRevision = 0
    private var resyncPosition = false
    private var statusFrame = NSRect.zero
    private var statusRightInset: CGFloat?
    private var statusTrackChanged = false
    private var openCapsuleWidth: CGFloat?
    private var confirmedPlayback: Playback?
    private var expectedPlayback: Playback?
    private var navigationOrigin: String?
    private var reconciliationAttempts = 0

    private lazy var panelController: NSHostingController<NowPlayingPanel> = {
        let controller = NSHostingController(rootView: makePanel())
        // The anchored frame is set explicitly; progress ticks never resize it.
        controller.sizingOptions = []
        return controller
    }()
    private var anchoredRestingFrame = NSRect.zero

    private enum PanelMode { case docked, floating, returning }
    private var mode: PanelMode = .docked
    private var panelOpen: Bool { anchoredOpen || mode != .docked }
    private var dockArmed = false
    private var pointerTimer: Timer?

    private struct FloatingGrab {
        let horizontalFraction: CGFloat
        let fromTop: CGFloat
        var sourceSize: NSSize? = nil
        var started = ProcessInfo.processInfo.systemUptime
    }

    private enum PointerDrag {
        case status(start: NSPoint, anchor: NSRect, hitFrame: NSRect)
        case floating(FloatingGrab)
        case settling(FloatingGrab, at: NSPoint)
    }
    private var pointerDrag: PointerDrag?
    private var statusPressed: Bool {
        if case .status = pointerDrag { return true }
        return false
    }

    private struct LabelMotion {
        let source: StatusLabel
        let target: StatusLabel
        let isTrackChange: Bool
        let started = CACurrentMediaTime()
        let startWidth: CGFloat
        let startColor: AlbumSwatch

        func progress(at time: TimeInterval = CACurrentMediaTime()) -> Double {
            let duration = isTrackChange ? PlayerMotion.trackDuration : PlayerMotion.artworkDuration
            return min(1, max(0, (time - started) / duration))
        }
    }

    private var statusLabel: StatusLabel?
    private var statusMotion: LabelMotion?
    private var installedStatusLabel: StatusLabel?
    private var mouseUpMonitor: Any?
    private var capsuleTimer: Timer?
    private var capsuleDisplayLink: AnyObject?
    private var capsuleFrames: StatusLabel.MotionFrames?
    private var capsuleWidth: CGFloat?
    private var capsuleOverflow: CGFloat = 0
    private var capsuleStarted = CACurrentMediaTime()
    private var capsuleDecorated = false
    private var menuTracking = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        cache.countLimit = 24
        cache.totalCostLimit = 12 * 1024 * 1024
        // A quit or interruption while floating must never strand the next launch without an item.
        item.isVisible = true
        if let button = item.button {
            button.target = self
            button.action = #selector(statusItemClicked)
            button.sendAction(on: [.leftMouseDown, .rightMouseUp])
        }
        anchoredPanel.isOpaque = false
        anchoredPanel.backgroundColor = .clear
        // The hosting view draws one soft shadow around the whole outline.
        anchoredPanel.hasShadow = false
        anchoredPanel.hidesOnDeactivate = false
        anchoredPanel.animationBehavior = .none
        anchoredPanel.level = .popUpMenu
        anchoredPanel.collectionBehavior = [.moveToActiveSpace, .fullScreenAuxiliary]
        anchoredPanel.title = "Playing Now"
        anchoredPanel.dismiss = { [weak self] in self?.closeAnchoredPanel() }
        installEventMonitors()
        panel.delegate = self
        panel.isReleasedWhenClosed = false
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = true
        panel.hidesOnDeactivate = false
        panel.level = .popUpMenu
        panel.animationBehavior = .none
        panel.title = "Playing Now"
        panel.dismiss = { [weak self] in self?.returnToMenuBar() }
        render()

        NotificationCenter.default.addObserver(
            self, selector: #selector(screenConfigurationChanged),
            name: NSApplication.didChangeScreenParametersNotification, object: nil
        )
        let workspace = NSWorkspace.shared.notificationCenter
        workspace.addObserver(self, selector: #selector(spotifyLifecycleChanged(_:)),
                              name: NSWorkspace.didLaunchApplicationNotification, object: nil)
        workspace.addObserver(self, selector: #selector(spotifyLifecycleChanged(_:)),
                              name: NSWorkspace.didTerminateApplicationNotification, object: nil)
        workspace.addObserver(self, selector: #selector(wokeFromSleep),
                               name: NSWorkspace.didWakeNotification, object: nil)
        workspace.addObserver(self, selector: #selector(accessibilityDisplayChanged),
                              name: NSWorkspace.accessibilityDisplayOptionsDidChangeNotification, object: nil)
        workspace.addObserver(self, selector: #selector(activeSpaceChanged),
                              name: NSWorkspace.activeSpaceDidChangeNotification, object: nil)
        workspace.addObserver(self, selector: #selector(activeApplicationChanged(_:)),
                              name: NSWorkspace.didActivateApplicationNotification, object: nil)
        refresh()
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        // Opening the bundle again provides recovery even if the floating window is unreachable.
        if mode != .docked { restoreStatusItem() }
        return false
    }

    @objc private func spotifyLifecycleChanged(_ notification: Notification) {
        guard let app = notification.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication,
              app.bundleIdentifier == SpotifyReader.bundleID else { return }
        refresh()
    }

    @objc private func wokeFromSleep() { refresh() }

    @objc private func activeSpaceChanged() { closeAnchoredPanel(animated: false) }

    @objc private func activeApplicationChanged(_ notification: Notification) {
        guard let app = notification.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication,
              app.processIdentifier != ProcessInfo.processInfo.processIdentifier else { return }
        closeAnchoredPanel()
    }

    @objc private func accessibilityDisplayChanged() {
        stopCapsuleCycle()
        if PlayerMotion.isReduced, anchoredPanel.isVisible {
            if anchoredOpen {
                animateAnchoredWindow(open: true, animated: false)
            } else {
                closeAnchoredPanel(animated: false)
            }
        }
        installedStatusLabel = nil
        capsuleStarted = CACurrentMediaTime()
        render()
    }

    @objc private func statusItemClicked() {
        guard mode == .docked else { return }
        if NSApp.currentEvent?.type == .rightMouseUp {
            showContextMenu()
        } else {
            beginStatusInteraction()
        }
    }

    /// A mouse-up monitor lets a plain click finish in the same event cycle as
    /// the release, so the popover appears while the native press highlight is
    /// still on screen instead of one timer tick later.
    private func installEventMonitors() {
        mouseUpMonitor = NSEvent.addLocalMonitorForEvents(matching: [.leftMouseUp]) { [weak self] event in
            MainActor.assumeIsolated { self?.statusMouseUp(at: NSEvent.mouseLocation) }
            return event
        }
    }

    private func statusMouseUp(at point: NSPoint) {
        guard mode == .docked, case .status(let start, let anchor, let hitFrame)? = pointerDrag else { return }
        // Take ownership of the release before toggling; the pointer timer can
        // also observe it while AppKit is tracking the status button.
        stopTrackingPointer()
        if start.y - point.y >= 12 {
            beginUndock(at: point, start: start, anchor: anchor)
            finishFloatingDrag(at: point)
            return
        }
        if hitFrame.contains(point) { togglePanel() }
        if !anchoredOpen { render() }
    }

    private func beginStatusInteraction() {
        guard pointerDrag == nil else { return }
        if let event = NSApp.currentEvent, event.type == .leftMouseDown,
           let anchor = statusItemFrame, let hitFrame = statusItemHitFrame {
            stopCapsuleCycle()
            // AppKit can forward a status-item event at the button center;
            // drag thresholds must instead use the physical pointer.
            trackPointer(.status(start: NSEvent.mouseLocation, anchor: anchor, hitFrame: hitFrame))
        } else {
            togglePanel()
        }
    }

    private func trackPointer(_ drag: PointerDrag) {
        pointerDrag = drag
        guard pointerTimer == nil else { return }
        let timer = Timer(timeInterval: 1.0 / 120, target: self, selector: #selector(pointerFrame(_:)),
                          userInfo: nil, repeats: true)
        pointerTimer = timer
        RunLoop.main.add(timer, forMode: .common)
        RunLoop.main.add(timer, forMode: .eventTracking)
    }

    private func stopTrackingPointer() {
        pointerTimer?.invalidate()
        pointerTimer = nil
        pointerDrag = nil
    }

    @objc private func pointerFrame(_ timer: Timer) {
        guard timer === pointerTimer, let pointerDrag else { return }
        let point = NSEvent.mouseLocation
        let pressed = NSEvent.pressedMouseButtons & 1 != 0
        switch pointerDrag {
        case .status(let start, let anchor, _):
            if !pressed {
                statusMouseUp(at: point)
            } else if start.y - point.y >= 12 {
                beginUndock(at: point, start: start, anchor: anchor)
            }
        case .floating(let grab):
            if pressed { moveFloating(at: point, grab: grab) }
            else { finishFloatingDrag(at: point) }
        case .settling(let grab, let destination):
            moveFloating(at: destination, grab: grab, checkDocking: false)
            if PlayerMotion.isReduced || ProcessInfo.processInfo.systemUptime - grab.started >= 0.22 {
                stopTrackingPointer()
                fitFloatingToScreen()
            }
        }
    }

    private func beginUndock(at point: NSPoint, start: NSPoint, anchor: NSRect) {
        // Take the capsule with us before asking the system to remove its status item.
        let image = item.button?.image
        statusFrame = anchor
        statusRightInset = FloatingGeometry.screen(at: start).map { $0.frame.maxX - anchor.midX }
        mode = .floating
        closeAnchoredPanel(animated: false)
        stopCapsuleCycle()
        finishStatusMotion()
        dockArmed = false
        panel.level = .floating
        panel.becomesKeyOnlyIfNeeded = true
        panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        let surface = FloatingSurface(player: makePanel(), capsule: image)
        panel.contentViewController = surface
        _ = surface.view
        guard surface.playerSize.width > 0, surface.playerSize.height > 0 else {
            restoreStatusItem()
            return
        }
        let size = image?.size ?? anchor.size
        let grab = FloatingGrab(horizontalFraction: min(0.85, max(0.15, (start.x - anchor.minX) / max(1, anchor.width))),
                                fromTop: min(24, max(10, anchor.maxY - start.y)), sourceSize: size)
        trackPointer(.floating(grab))
        panel.alphaValue = 1
        moveFloating(at: point, grab: grab, checkDocking: false)
        panel.orderFrontRegardless()
        item.isVisible = false
        refresh()
    }

    private func beginFloatingDrag() {
        guard mode == .floating, NSEvent.pressedMouseButtons & 1 != 0 else { return }
        if case .settling = pointerDrag { stopTrackingPointer() }
        guard pointerDrag == nil else { return }
        let point = NSEvent.mouseLocation
        let frame = panel.frame
        trackPointer(.floating(FloatingGrab(
            horizontalFraction: min(1, max(0, (point.x - frame.minX) / max(1, frame.width))),
            fromTop: min(frame.height, max(0, frame.maxY - point.y))
        )))
    }

    private func moveFloating(at point: NSPoint, grab: FloatingGrab, checkDocking: Bool = true) {
        guard mode == .floating, let surface = panel.contentViewController as? FloatingSurface else { return }
        let amount = grab.sourceSize == nil || PlayerMotion.isReduced ? 1 :
            PlayerMotion.ease((ProcessInfo.processInfo.systemUptime - grab.started) / 0.22)
        let target = surface.playerSize
        let source = grab.sourceSize ?? target
        let size = NSSize(width: source.width + (target.width - source.width) * amount,
                          height: source.height + (target.height - source.height) * amount)
        let frame = NSRect(x: point.x - size.width * grab.horizontalFraction,
                           y: point.y + min(size.height, grab.fromTop) - size.height,
                           width: size.width, height: size.height)
        if frame != panel.frame { panel.setFrame(frame, display: true) }
        surface.showMorph(amount)
        if checkDocking {
            let armed = FloatingGeometry.dockingScreen(at: point) != nil
            if dockArmed != armed {
                dockArmed = armed
                updatePanel()
            }
        }
    }

    private func finishFloatingDrag(at point: NSPoint) {
        guard mode == .floating, case .floating(let grab) = pointerDrag else { return }
        stopTrackingPointer()
        if let screen = FloatingGeometry.dockingScreen(at: point) {
            returnToMenuBar(on: screen)
        } else {
            if dockArmed {
                dockArmed = false
                updatePanel()
            }
            if grab.sourceSize != nil, !PlayerMotion.isReduced,
               ProcessInfo.processInfo.systemUptime - grab.started < 0.22 {
                trackPointer(.settling(grab, at: point))
                return
            }
            moveFloating(at: point, grab: grab)
            fitFloatingToScreen()
        }
    }

    private func returnToMenuBar(on screen: NSScreen? = nil) {
        guard mode == .floating, let surface = panel.contentViewController as? FloatingSurface else {
            if mode != .docked { restoreStatusItem() }
            return
        }
        stopTrackingPointer()
        dockArmed = false
        mode = .returning
        updatePanel()
        if PlayerMotion.isReduced {
            restoreStatusItem()
            return
        }
        let image = item.button?.image
        surface.setCapsule(image)
        let start = panel.frame
        let screen = screen ?? FloatingGeometry.screen(at: NSEvent.mouseLocation) ?? panel.screen ?? NSScreen.main
        guard let screen else { restoreStatusItem(); return }
        let size = image?.size ?? statusFrame.size
        let bounds = screen.frame
        let center = statusRightInset.map { bounds.maxX - $0 } ?? statusFrame.midX
        let x = min(bounds.maxX - size.width / 2 - 4, max(bounds.minX + size.width / 2 + 4, center))
        let end = NSRect(x: x - size.width / 2, y: bounds.maxY - size.height - 5, width: size.width, height: size.height)
        let started = ProcessInfo.processInfo.systemUptime
        let timer = Timer(timeInterval: 1.0 / 60, repeats: true) { [weak self, weak surface] timer in
            MainActor.assumeIsolated {
                guard let self, let surface, self.mode == .returning else { timer.invalidate(); return }
                let fraction = PlayerMotion.ease((ProcessInfo.processInfo.systemUptime - started) / 0.23)
                let frame = NSRect(x: start.minX + (end.minX - start.minX) * fraction,
                                   y: start.minY + (end.minY - start.minY) * fraction,
                                   width: start.width + (end.width - start.width) * fraction,
                                   height: start.height + (end.height - start.height) * fraction)
                self.panel.setFrame(frame, display: true)
                surface.showMorph(1 - fraction)
                if fraction >= 1 { self.restoreStatusItem() }
            }
        }
        pointerTimer = timer
        RunLoop.main.add(timer, forMode: .common)
    }

    private func restoreStatusItem() {
        stopTrackingPointer()
        mode = .docked
        dockArmed = false
        if panel.isVisible { panel.close() }
        panel.contentViewController = nil
        panel.level = .popUpMenu
        panel.becomesKeyOnlyIfNeeded = false
        panel.collectionBehavior = []
        item.isVisible = true
        render()
    }

    @objc private func screenConfigurationChanged() {
        if mode == .returning { restoreStatusItem() }
        if mode == .floating, pointerDrag == nil { fitFloatingToScreen() }
        if anchoredOpen { closeAnchoredPanel(animated: false) }
    }

    private func fitFloatingToScreen() {
        guard let screen = panel.screen ?? NSScreen.main,
              let surface = panel.contentViewController as? FloatingSurface else {
            restoreStatusItem()
            return
        }
        let size = surface.playerSize
        let frame = NSRect(x: panel.frame.minX, y: panel.frame.maxY - size.height,
                           width: size.width, height: size.height)
        panel.setFrame(FloatingGeometry.clamped(frame, to: screen), display: true)
    }

    private func showContextMenu() {
        guard let button = item.button else { return }
        menuTracking = true
        stopCapsuleCycle()
        defer {
            menuTracking = false
            render()
        }
        closeAnchoredPanel(animated: false)
        let menu = NSMenu()
        let quit = menu.addItem(withTitle: "Keluar", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "")
        quit.target = NSApp
        menu.popUp(positioning: nil, at: NSPoint(x: button.bounds.minX, y: button.bounds.minY), in: button)
    }

    private func togglePanel() {
        if anchoredOpen {
            closeAnchoredPanel()
            return
        }
        guard let button = item.button, let anchor = statusItemFrame else { return }
        statusFrame = anchor
        anchoredOpen = true
        anchoredRevision += 1
        let revision = anchoredRevision
        let alreadyVisible = anchoredPanel.isVisible
        syncAnchoredAppearance()
        panelController.rootView = makePanel()
        if !alreadyVisible {
            anchoredPanel.contentViewController = panelController
            layoutAnchoredPanel()
            animateAnchoredWindow(open: false, animated: false)
        }
        // Keep the existing image width through presentation and in-place updates.
        openCapsuleWidth = button.image?.size.width
        stopCapsuleCycle()
        anchoredPanel.ignoresMouseEvents = false
        anchoredPanel.makeKeyAndOrderFront(nil)
        animateAnchoredWindow(open: true, animated: !PlayerMotion.isReduced)
        installOutsideMonitors()
        // NSButton finishes its own press tracking after the mouse-up callback.
        RunLoop.main.perform(inModes: [.default]) { [weak self] in
            MainActor.assumeIsolated {
                guard let self, self.anchoredOpen, self.anchoredRevision == revision else { return }
                self.item.button?.highlight(true)
            }
        }
        render()
        refresh()
    }

    private func installOutsideMonitors() {
        let clicks: NSEvent.EventTypeMask = [.leftMouseDown, .rightMouseDown, .otherMouseDown]
        localOutsideMonitor = NSEvent.addLocalMonitorForEvents(matching: clicks.union(.keyDown)) { [weak self] event in
            let handled = MainActor.assumeIsolated {
                guard let self else { return false }
                if event.type == .keyDown {
                    if event.keyCode == 53, event.window === self.anchoredPanel {
                        self.closeAnchoredPanel()
                        return true
                    }
                } else if event.window == nil || event.window !== self.item.button?.window {
                    self.dismissForOutsideClick(at: self.screenPoint(of: event))
                }
                return false
            }
            return handled ? nil : event
        }
        globalOutsideMonitor = NSEvent.addGlobalMonitorForEvents(matching: clicks) { [weak self] event in
            MainActor.assumeIsolated {
                guard let self else { return }
                self.dismissForOutsideClick(at: self.screenPoint(of: event))
            }
        }
    }

    private func dismissForOutsideClick(at point: NSPoint) {
        guard anchoredOpen, statusItemHitFrame?.contains(point) != true else { return }
        let inset = NowPlayingPanel.shadowInset
        let window = anchoredPanel.frame
        let frame = NSRect(x: window.minX + inset, y: window.minY + inset,
                           width: window.width - 2 * inset, height: window.height - inset)
        let local = CGPoint(x: point.x - frame.minX, y: frame.maxY - point.y)
        let shape = PlayerOutline(radius: 16, arrowCenter: arrowCenter)
        if !shape.path(in: CGRect(origin: .zero, size: frame.size)).contains(local) { closeAnchoredPanel() }
    }

    private func closeAnchoredPanel(animated: Bool = true) {
        guard anchoredOpen || (!animated && anchoredPanel.isVisible) else { return }
        anchoredOpen = false
        anchoredRevision += 1
        let revision = anchoredRevision
        if let monitor = localOutsideMonitor { NSEvent.removeMonitor(monitor) }
        if let monitor = globalOutsideMonitor { NSEvent.removeMonitor(monitor) }
        localOutsideMonitor = nil
        globalOutsideMonitor = nil
        item.button?.highlight(false)
        anchoredPanel.ignoresMouseEvents = true
        let finish = { [weak self] in
            guard let self, self.anchoredRevision == revision else { return }
            self.anchoredPanel.orderOut(nil)
            self.anchoredPanel.contentViewController = nil
            self.openCapsuleWidth = nil
            self.capsuleStarted = CACurrentMediaTime()
            if self.mode == .docked { self.render() }
        }
        animateAnchoredWindow(open: false, animated: animated && !PlayerMotion.isReduced, completion: finish)
    }

    private func animateAnchoredWindow(open: Bool, animated: Bool, completion: (() -> Void)? = nil) {
        let hitEdge = statusItemHitFrame?.minY ?? statusFrame.minY
        let lift = min(7, max(0, hitEdge - anchoredRestingFrame.maxY - 1))
        let frame = anchoredRestingFrame.offsetBy(dx: 0, dy: open || PlayerMotion.isReduced ? 0 : lift)
        // Move and fade the composed outline, soft shadow and controls as one surface.
        NSAnimationContext.runAnimationGroup { context in
            context.duration = animated ? (open ? 0.20 : 0.18) : 0
            context.timingFunction = open
                ? CAMediaTimingFunction(controlPoints: 0.18, 0.72, 0.32, 1)
                : CAMediaTimingFunction(controlPoints: 0.4, 0, 0.7, 1)
            let animator = anchoredPanel.animator()
            animator.setFrame(frame, display: false)
            animator.alphaValue = open ? 1 : 0
        } completionHandler: {
            MainActor.assumeIsolated { completion?() }
        }
    }

    func windowWillClose(_ notification: Notification) {
        if mode != .docked {
            stopTrackingPointer()
            mode = .docked
            dockArmed = false
            item.isVisible = true
            panel.level = .popUpMenu
            panel.becomesKeyOnlyIfNeeded = false
            panel.collectionBehavior = []
        }
        panel.contentViewController = nil
    }

    private var statusItemFrame: NSRect? {
        guard let button = item.button, let window = button.window else { return nil }
        return window.convertToScreen(button.convert(button.bounds, to: nil))
    }

    // The menu bar dispatches clicks over its full status window, including
    // the vertical insets around the button. Keep the narrower visual frame
    // for positioning the panel and for the undock animation.
    private var statusItemHitFrame: NSRect? { item.button?.window?.frame }

    private func screenPoint(of event: NSEvent) -> NSPoint {
        event.window?.convertPoint(toScreen: event.locationInWindow) ?? event.locationInWindow
    }

    private var runningSpotifyPID: pid_t? {
        NSRunningApplication.runningApplications(withBundleIdentifier: SpotifyReader.bundleID)
            .first(where: { !$0.isTerminated })?.processIdentifier
    }

    private func refresh() {
        timer?.invalidate()
        let pid = runningSpotifyPID
        if spotifyPID != pid {
            spotifyPID = pid
            readFailures = 0
            confirmedPlayback = nil
            expectedPlayback = nil
            navigationOrigin = nil
            reconciliationAttempts = 0
            update(pid == nil ? .closed : .unavailable)
        }
        guard let pid, !reading, commandTask == nil else { return }
        reading = true
        let previous: Track?
        if case .track(let track, _) = display { previous = track } else { previous = nil }
        let includePosition = panelOpen
        let revision = commandRevision
        Task {
            let result = await spotify.read(pid: pid, previousTrack: previous, includePosition: includePosition)
            reading = false
            guard spotifyPID == pid, runningSpotifyPID == pid, revision == commandRevision else {
                refresh()
                return
            }
            consume(result)
        }
    }

    private func consume(_ result: SpotifyReading) {
        if reconciliationAttempts > 0 {
            let needsRetry: Bool
            switch result {
            case .track(let track, let playback, _):
                needsRetry = track.visualIdentity == navigationOrigin
                    || expectedPlayback.map { $0 != playback } == true
            case .changedDuringRead, .unavailable, .idle, .pausedWithoutTrack:
                needsRetry = true
            case .permissionDenied:
                needsRetry = false
            }
            if needsRetry {
                reconciliationAttempts -= 1
                scheduleRefresh(after: 0.18)
                return
            }
        }
        reconciliationAttempts = 0
        expectedPlayback = nil
        navigationOrigin = nil
        let interval: TimeInterval
        if result != .unavailable { readFailures = 0 }
        switch result {
        case .track(let track, let playback, let sample):
            confirmedPlayback = playback
            updatePlayback(track, playback, sample)
            interval = panelOpen ? 1 : (playback == .playing ? 2 : 4)
        case .pausedWithoutTrack:
            confirmedPlayback = .paused
            if case .track(let track, _) = display { updatePlayback(track, .paused, nil) }
            else { update(.idle) }
            interval = panelOpen ? 1 : 4
        case .idle:
            update(.idle)
            interval = 5
        case .changedDuringRead:
            interval = 0.4
        case .permissionDenied:
            update(.denied)
            interval = 15
        case .unavailable:
            readFailures += 1
            if readFailures >= 2 { update(.unavailable) }
            interval = readFailures >= 2 ? 5 : 2
        }

        scheduleRefresh(after: interval)
    }

    private func scheduleRefresh(after interval: TimeInterval) {
        let next = Timer(timeInterval: interval, repeats: false) { [weak self] _ in
            Task { @MainActor in self?.refresh() }
        }
        next.tolerance = min(0.5, interval / 5)
        timer = next
        RunLoop.main.add(next, forMode: .common)
    }

    private func updatePlayback(_ track: Track, _ playback: Playback, _ sample: PlaybackPosition?) {
        let previous = position
        if case .track(let oldTrack, let oldPlayback) = display, oldTrack.id == track.id, !track.id.isEmpty {
            if let sample, let duration = track.duration {
                let predicted = previous?.elapsed(at: sample.uptime, playing: oldPlayback == .playing, duration: duration)
                let drift = predicted.map { abs($0 - sample.seconds) } ?? .infinity
                if oldPlayback != playback || resyncPosition || drift > (playback == .paused ? 0.08 : 0.25) {
                    position = sample
                }
            } else if oldPlayback != playback, let previous, let duration = track.duration {
                let now = ProcessInfo.processInfo.systemUptime
                position = PlaybackPosition(
                    seconds: previous.elapsed(at: now, playing: oldPlayback == .playing, duration: duration),
                    uptime: now
                )
            }
        } else {
            position = sample
        }
        if sample != nil { resyncPosition = false }
        let next = Display.track(track, playback)
        let shouldUpdatePanel = display == next && position != previous
        update(next)
        if shouldUpdatePanel { updatePanel() }
    }

    private func handle(_ command: PlaybackCommand) {
        guard let pid = spotifyPID, runningSpotifyPID == pid, case .track(let track, let playback) = display else { return }
        timer?.invalidate()
        commandRevision += 1
        let revision = commandRevision
        let previousCommand = commandTask
        let outgoing: PlaybackCommand
        switch command {
        case .toggle:
            let target: Playback = playback == .playing ? .paused : .playing
            outgoing = .setPlayback(target)
            updatePlayback(track, target, nil)
        case .seek(let seconds, let trackID) where track.id == trackID:
            outgoing = command
            position = PlaybackPosition(seconds: seconds, uptime: ProcessInfo.processInfo.systemUptime)
            updatePanel()
        default:
            outgoing = command
        }
        commandTask = Task {
            await previousCommand?.value
            if runningSpotifyPID == pid, spotifyPID == pid {
                do {
                    try await spotify.perform(outgoing, pid: pid)
                    guard spotifyPID == pid, runningSpotifyPID == pid else {
                        if commandRevision == revision {
                            commandTask = nil
                            refresh()
                        }
                        return
                    }
                    switch outgoing {
                    case .setPlayback(let target):
                        confirmedPlayback = target
                        expectedPlayback = target
                        reconciliationAttempts = 2
                    case .previous, .next:
                        navigationOrigin = track.visualIdentity
                        reconciliationAttempts = 2
                    default: break
                    }
                } catch let error as NSError where error.code == -1743 {
                    if commandRevision == revision { update(.denied) }
                } catch {
                    if case .setPlayback = outgoing, commandRevision == revision,
                       let confirmedPlayback, case .track(let current, _) = display {
                        updatePlayback(current, confirmedPlayback, nil)
                    }
                    NSLog("Playing Now: Spotify playback command failed (%@)", error.localizedDescription)
                }
            }
            guard commandRevision == revision else { return }
            commandTask = nil
            resyncPosition = true
            refresh()
        }
    }

    private func update(_ next: Display) {
        let previous = display
        display = next
        let url: URL?
        if case .track(let track, _) = next {
            url = track.artworkURL
        } else {
            url = nil
            position = nil
        }
        if artworkURL != url {
            artworkGeneration += 1
            artworkTask?.cancel()
            artworkTask = nil
            artworkURL = url
            artwork = url.flatMap { cache.object(forKey: $0 as NSURL) }
            retryArtworkAfter = 0
        }
        if previous != next {
            let trackChanged = previous.trackIdentity != nil && next.trackIdentity != nil
                && previous.trackIdentity != next.trackIdentity
            if previous.trackIdentity != next.trackIdentity {
                capsuleWidth = nil
                capsuleStarted = CACurrentMediaTime()
                stopCapsuleCycle()
            }
            let hasTrack = next.trackIdentity != nil
            let needsResize = !hasTrack || previous.trackIdentity == nil
            render(trackChanged: trackChanged, resizePanel: needsResize)
        }
        guard let url, artwork == nil, artworkTask == nil,
              ProcessInfo.processInfo.systemUptime >= retryArtworkAfter else { return }

        let generation = artworkGeneration
        artworkTask = Task {
            do {
                let decoded = try await ArtworkLoader.load(url)
                guard !Task.isCancelled, generation == artworkGeneration, artworkURL == url else { return }
                let ready = Artwork(decoded: decoded)
                cache.setObject(ready, forKey: url as NSURL, cost: decoded.image.bytesPerRow * decoded.image.height)
                artwork = ready
                artworkTask = nil
                render()
            } catch {
                guard !Task.isCancelled, generation == artworkGeneration else { return }
                artworkTask = nil
                retryArtworkAfter = ProcessInfo.processInfo.systemUptime + 30
            }
        }
    }

    private func makePanel() -> NowPlayingPanel {
        var configuration = NowPlayingPanel(display: display, artwork: artwork, position: position) { [weak self] command in
            self?.handle(command)
        }
        let screen = mode == .docked
            ? FloatingGeometry.screen(at: NSPoint(x: statusFrame.midX, y: statusFrame.midY)) ?? NSScreen.main
            : panel.screen ?? NSScreen.main
        let inset: CGFloat = mode == .docked ? 32 : 12
        configuration.availableWidth = screen.map {
            let visible = $0.visibleFrame
            return max(1, min(visible.width - inset, visible.height - 172))
        } ?? 260
        if anchoredOpen, mode == .docked { configuration.arrowCenter = arrowCenter }
        if mode != .docked {
            configuration.floating = FloatingControls(
                docking: dockArmed,
                beginDrag: { [weak self] in self?.beginFloatingDrag() },
                dock: { [weak self] in self?.returnToMenuBar() }
            )
        }
        return configuration
    }

    private func render(trackChanged: Bool = false, resizePanel: Bool = false) {
        updatePanel(resize: resizePanel)
        guard let button = item.button else { return }
        statusTrackChanged = statusTrackChanged || trackChanged
        // Neither playback updates nor artwork may redraw a pressed anchor.
        guard !statusPressed, !menuTracking else { return }
        let animateTrackChange = statusTrackChanged
        statusTrackChanged = false
        if case .track(let track, let playback) = display {
            let label = StatusLabel(title: track.title, artist: track.artist, artwork: artwork)
            if capsuleWidth == nil || statusLabel?.text != label.text {
                let width = capsuleWidth ?? label.width
                capsuleWidth = width
                capsuleOverflow = label.overflow(in: width)
            }
            if !anchoredPanel.isVisible, statusLabel == nil { item.length = NSStatusItem.variableLength }
            if !anchoredPanel.isVisible || (openCapsuleWidth ?? 0) >= 52 {
                if !anchoredPanel.isVisible, !animateTrackChange, statusLabel == label, statusMotion == nil,
                    let width = button.image?.size.width, width != capsuleWidth,
                    !PlayerMotion.isReduced, mode == .docked {
                     startStatusMotion(from: label, to: label, trackChanged: false, width: width, color: label.color)
                } else {
                    updateStatusLabel(label, trackChanged: animateTrackChange)
                    if statusMotion == nil || PlayerMotion.isReduced {
                        finishStatusMotion()
                    } else {
                        scheduleCapsuleFrame(after: nil)
                    }
                }
            }
            if button.toolTip != label.text { button.toolTip = label.text }
            button.setAccessibilityLabel("\(label.text), \(playback.label)")
        } else {
            statusMotion = nil
            stopCapsuleCycle()
            statusLabel = nil
            capsuleDecorated = false
            installedStatusLabel = nil
            if !anchoredPanel.isVisible, item.length != NSStatusItem.squareLength || button.image == nil {
                item.length = NSStatusItem.squareLength
                button.image = NSImage(systemSymbolName: "music.note", accessibilityDescription: nil)
            }
            button.toolTip = display.message
            button.setAccessibilityLabel("Playing Now, \(display.message)")
        }
    }

    private func updateStatusLabel(_ label: StatusLabel, trackChanged: Bool) {
        let previous = statusLabel
        guard label != previous || trackChanged else { return }
        statusLabel = label
        guard let previous, !PlayerMotion.isReduced, mode == .docked else {
            finishStatusMotion()
            return
        }
        if let motion = statusMotion {
            let phase = PlayerMotion.ease(motion.progress())
            startStatusMotion(from: phase < 0.5 ? motion.source : motion.target, to: label, trackChanged: trackChanged,
                                width: item.button?.image?.size.width ?? motion.startWidth,
                                color: motion.startColor.mixed(with: motion.target.color, fraction: phase))
        } else {
            startStatusMotion(from: previous, to: label, trackChanged: trackChanged,
                                width: item.button?.image?.size.width ?? previous.width, color: previous.color)
        }
    }

    private func startStatusMotion(from source: StatusLabel, to target: StatusLabel, trackChanged: Bool,
                                    width: CGFloat, color: AlbumSwatch) {
        statusMotion = LabelMotion(source: source, target: target, isTrackChange: trackChanged,
                                   startWidth: width, startColor: color)
        stopCapsuleCycle()
        capsuleDecorated = false
        scheduleCapsuleFrame(after: nil)
    }

    private func drawStatusFrame(_ motion: LabelMotion, at time: TimeInterval) {
        let progress = motion.progress(at: time)
        if progress >= 1 {
            finishStatusMotion()
            return
        }
        installedStatusLabel = nil
        item.button?.image = StatusLabel.image(to: motion.target, from: motion.source, progress: progress,
                                               trackChanged: motion.isTrackChange, startWidth: motion.startWidth,
                                               startColor: motion.startColor,
                                               fixedWidth: anchoredPanel.isVisible ? openCapsuleWidth : nil,
                                               targetWidth: capsuleWidth)
        scheduleCapsuleFrame(after: nil)
    }

    private func finishStatusMotion() {
        if statusMotion != nil { stopCapsuleCycle() }
        statusMotion = nil
        guard let statusLabel, let button = item.button else { return }
        let width = anchoredPanel.isVisible ? openCapsuleWidth : capsuleWidth
        if installedStatusLabel != statusLabel || button.image?.size.width != width
            || (anchoredPanel.isVisible && capsuleDecorated) {
            installedStatusLabel = statusLabel
            capsuleDecorated = false
            button.image = StatusLabel.image(to: statusLabel, fixedWidth: width)
        }
        if capsuleTimer == nil, capsuleDisplayLink == nil { scheduleCapsuleFrame() }
    }

    private func stopCapsuleCycle() {
        capsuleTimer?.invalidate()
        capsuleTimer = nil
        stopCapsuleDisplayLink()
        capsuleFrames = nil
    }

    private func stopCapsuleDisplayLink() {
        if #available(macOS 14, *), let link = capsuleDisplayLink as? CADisplayLink { link.invalidate() }
        capsuleDisplayLink = nil
    }

    private var capsuleCanAnimate: Bool {
        mode == .docked && !statusPressed && !menuTracking && !PlayerMotion.isReduced
            && (!anchoredPanel.isVisible || statusMotion != nil)
    }

    private func scheduleCapsuleFrame(after delay: TimeInterval? = 0.75) {
        guard capsuleCanAnimate, statusLabel != nil, let button = item.button, capsuleWidth != nil else { return }
        guard statusMotion != nil || capsuleOverflow > 0 else { return }
        if delay == nil, #available(macOS 14, *) {
            capsuleTimer?.invalidate()
            capsuleTimer = nil
            if capsuleDisplayLink == nil {
                let link = button.displayLink(target: self, selector: #selector(capsuleRefresh(_:)))
                capsuleDisplayLink = link
                link.add(to: .main, forMode: .default)
            }
            return
        }
        stopCapsuleDisplayLink()
        guard capsuleTimer == nil else { return }
        let delay = max(0.001, delay ?? 1.0 / 30)
        let timer = Timer(timeInterval: delay, target: self, selector: #selector(drawCapsuleFrame(_:)),
                          userInfo: nil, repeats: false)
        timer.tolerance = delay > 0.5 ? 0.04 : 0
        capsuleTimer = timer
        RunLoop.main.add(timer, forMode: .common)
    }

    @objc private func drawCapsuleFrame(_ timer: Timer) {
        guard timer === capsuleTimer else { return }
        capsuleTimer = nil
        renderCapsuleFrame(at: CACurrentMediaTime())
    }

    @available(macOS 14, *)
    @objc private func capsuleRefresh(_ link: CADisplayLink) {
        guard capsuleDisplayLink === link else { return }
        renderCapsuleFrame(at: link.targetTimestamp)
    }

    private func renderCapsuleFrame(at now: TimeInterval) {
        guard capsuleCanAnimate, let label = statusLabel, let width = capsuleWidth, let button = item.button else {
            stopCapsuleCycle()
            return
        }
        if let motion = statusMotion {
            drawStatusFrame(motion, at: now)
            return
        }
        let cycle = CapsuleCycle.sample(elapsed: now - capsuleStarted, overflow: capsuleOverflow)
        if cycle.hasTextMotion {
            if capsuleFrames == nil {
                capsuleFrames = StatusLabel.MotionFrames(label: label, width: width)
            }
            button.image = capsuleFrames?.image(cycle)
        } else {
            capsuleFrames = nil
            if capsuleDecorated {
                button.image = StatusLabel.image(to: label, fixedWidth: width)
            }
        }
        capsuleDecorated = cycle.hasTextMotion
        scheduleCapsuleFrame(after: cycle.nextUpdate)
    }

    private func updatePanel(resize: Bool = false) {
        if let surface = panel.contentViewController as? FloatingSurface, panelOpen {
            surface.player.rootView = makePanel()
            if resize, mode == .floating {
                surface.measure()
                if pointerDrag == nil { fitFloatingToScreen() }
            }
            return
        }
        if anchoredOpen {
            syncAnchoredAppearance()
            panelController.rootView = makePanel()
            if resize { layoutAnchoredPanel() }
        }
    }

    private func syncAnchoredAppearance() {
        let isLight = (artwork?.color ?? .neutral).foreground == .black
        let appearance: NSAppearance.Name = isLight ? .aqua : .darkAqua
        if anchoredPanel.appearance?.name != appearance {
            anchoredPanel.appearance = NSAppearance(named: appearance)
        }
    }

    private func layoutAnchoredPanel() {
        let point = NSPoint(x: statusFrame.midX, y: statusFrame.midY)
        guard let screen = FloatingGeometry.screen(at: point) ?? NSScreen.main else { return }
        let inset = NowPlayingPanel.shadowInset
        let size = panelController.sizeThatFits(in: .zero)
        let bodySize = NSSize(width: size.width - inset * 2, height: size.height - inset)
        guard bodySize.width > 1, bodySize.height > 1 else { return }
        var body = FloatingGeometry.anchoredFrame(size: bodySize, below: statusFrame, visible: screen.visibleFrame)
        if let hit = statusItemHitFrame {
            body.origin.y -= max(0, body.maxY - hit.minY + 1)
        }
        anchoredRestingFrame = NSRect(x: body.minX - inset, y: body.minY - inset,
                                     width: size.width, height: size.height)
        let clearance = min(31, body.width / 2)
        arrowCenter = min(body.width - clearance, max(clearance, point.x - body.minX))
        panelController.rootView = makePanel()
        anchoredPanel.setFrame(anchoredRestingFrame, display: true)
    }
}

@main
enum Main {
    @MainActor
    static func main() {
        let app = NSApplication.shared
        let delegate = PlayingNowApp()
        app.delegate = delegate
        withExtendedLifetime(delegate) { app.run() }
    }
}
