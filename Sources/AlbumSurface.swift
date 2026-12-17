import SwiftUI

/// Interpolate only when the record's artwork changes, deriving foreground
/// contrast from the displayed color even in the middle of the transition.
struct AlbumSurface<Content: View>: View, Animatable {
    var color: AlbumSwatch
    let content: (AlbumSwatch) -> Content

    var animatableData: AnimatablePair<Double, AnimatablePair<Double, Double>> {
        get { AnimatablePair(color.red, AnimatablePair(color.green, color.blue)) }
        set {
            color = AlbumSwatch(red: newValue.first, green: newValue.second.first, blue: newValue.second.second)
        }
    }

    var body: some View { content(color) }
}

/// Wraps interactive content in native Liquid Glass when the OS supports it,
/// falling back to the system material on older systems.
struct GlassButton<Content: View>: View {
    let reduceTransparency: Bool
    let color: AlbumSwatch
    let content: Content

    init(reduceTransparency: Bool, color: AlbumSwatch, @ViewBuilder content: () -> Content) {
        self.reduceTransparency = reduceTransparency
        self.color = color
        self.content = content()
    }

    var body: some View {
        if reduceTransparency {
            content
                .background(color.mixed(with: color.foreground == .black
                    ? AlbumSwatch(red: 1, green: 1, blue: 1) : .neutral, fraction: 0.20).color, in: Circle())
        } else {
            adaptiveMaterial
        }
    }

    @ViewBuilder
    private var adaptiveMaterial: some View {
        #if compiler(>=6.2)
        if #available(macOS 26, *), color.foreground == .white {
            content
                .glassEffect(.clear.tint(color.color.opacity(0.20)).interactive(), in: Circle())
        } else {
            tonalMaterial
        }
        #else
        tonalMaterial
        #endif
    }

    private var tonalMaterial: some View {
        // Glass adds a strong rim on light artwork. A translucent tonal fill
        // gives the main button hierarchy without a second outline.
        content
            .background(Color(nsColor: color.foreground).opacity(0.085), in: Circle())
    }
}
