import AppKit
import SwiftUI

@MainActor
final class FloatingSurface: NSViewController {
    let player: NSHostingController<NowPlayingPanel>
    private let capsule = NSImageView()
    private(set) var playerSize: NSSize = .zero

    init(player: NowPlayingPanel, capsule image: NSImage?) {
        self.player = NSHostingController(rootView: player)
        super.init(nibName: nil, bundle: nil)
        capsule.image = image
        capsule.imageScaling = .scaleNone
        capsule.imageAlignment = .alignTop
    }

    required init?(coder: NSCoder) { nil }

    override func loadView() {
        view = NSView(frame: .zero)
        view.wantsLayer = true
        view.layer?.masksToBounds = true
        addChild(player)
        view.addSubview(player.view)
        capsule.autoresizingMask = [.width, .height]
        view.addSubview(capsule)
        measure()
    }

    func measure() {
        playerSize = player.view.fittingSize
        layoutPlayer()
    }

    func setCapsule(_ image: NSImage?) { capsule.image = image }

    override func viewDidLayout() {
        super.viewDidLayout()
        layoutPlayer()
    }

    private func layoutPlayer() {
        let bounds = view.bounds
        let frame = NSRect(x: bounds.midX - playerSize.width / 2,
                           y: bounds.maxY - playerSize.height, width: playerSize.width, height: playerSize.height)
        if player.view.frame != frame { player.view.frame = frame }
        if capsule.frame != bounds { capsule.frame = bounds }
    }

    func showMorph(_ amount: Double) {
        let reveal = PlayerMotion.ease((amount - 0.23) / 0.77)
        player.view.alphaValue = reveal
        capsule.alphaValue = 1 - reveal
        capsule.isHidden = reveal >= 1
        player.view.isHidden = reveal <= 0
        view.layer?.cornerRadius = (min(12, view.bounds.height / 2) * (1 - amount)) + 20 * amount
    }
}

enum FloatingGeometry {
    static func screen(at point: NSPoint) -> NSScreen? {
        NSScreen.screens.first { $0.frame.contains(point) }
    }

    static func dockingScreen(at point: NSPoint) -> NSScreen? {
        NSScreen.screens.first { screen in
            let frame = screen.frame
            let zone = max(32, min(54, frame.maxY - screen.visibleFrame.maxY + 4))
            return point.x >= frame.minX && point.x < frame.maxX
                && point.y >= frame.maxY - zone && point.y <= frame.maxY
        }
    }

    static func clamped(_ frame: NSRect, to screen: NSScreen) -> NSRect {
        let visible = screen.visibleFrame.insetBy(dx: 5, dy: 5)
        return NSRect(x: max(visible.minX, min(frame.minX, visible.maxX - frame.width)),
                      y: max(visible.minY, min(frame.minY, visible.maxY - frame.height)),
                      width: frame.width, height: frame.height)
    }

    static func anchoredFrame(size: NSSize, below anchor: NSRect, visible: NSRect) -> NSRect {
        let bounds = visible.insetBy(dx: 5, dy: 5)
        let x = max(bounds.minX, min(anchor.midX - size.width / 2, bounds.maxX - size.width))
        let top = min(visible.maxY - 2, anchor.minY - 3)
        return NSRect(origin: NSPoint(x: x, y: max(bounds.minY, top - size.height)), size: size)
    }
}
