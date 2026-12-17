import AppKit

/// Each pass scrolls one line forward and resets only after fading to zero.
struct CapsuleCycle {
    var scroll: CGFloat = 0
    var marqueeOpacity: Double = 0
    /// Nil requests display-synchronized frames; otherwise wake once at a phase boundary.
    var nextUpdate: TimeInterval? = 4

    var hasTextMotion: Bool { marqueeOpacity > 0 || nextUpdate == nil }

    static func sample(elapsed: TimeInterval, overflow: CGFloat) -> Self {
        guard overflow > 0 else { return Self() }
        let initialDelay = 4.0
        guard elapsed >= initialDelay else {
            return Self(nextUpdate: initialDelay - elapsed)
        }
        let travel = Double(overflow) / 30
        let hold = 1.5
        let fade = 0.32
        let end = travel + hold
        let passLength = end + 2 * fade
        let period = passLength + 19
        let age = (elapsed - initialDelay).truncatingRemainder(dividingBy: period)
        guard age < passLength else {
            return Self(nextUpdate: period - age)
        }
        if age < travel {
            return Self(scroll: min(overflow, CGFloat(age * 30)),
                        marqueeOpacity: PlayerMotion.ease(age / min(0.18, travel)), nextUpdate: nil)
        }
        if age < end {
            return Self(scroll: overflow, marqueeOpacity: 1, nextUpdate: end - age)
        }
        if age < end + fade {
            let opacity = 1 - PlayerMotion.ease((age - end) / fade)
            return Self(scroll: overflow, marqueeOpacity: opacity, nextUpdate: nil, restingOpacity: 0)
        }
        return Self(nextUpdate: nil, restingOpacity: PlayerMotion.ease((age - end - fade) / fade))
    }

    /// Override the usual complementary opacity during the invisible marquee reset.
    var restingOpacity: Double? = nil

    var staticOpacity: Double { restingOpacity ?? 1 - marqueeOpacity }
}
