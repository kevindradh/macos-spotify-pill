import AppKit
import ImageIO
import SwiftUI

/// One sRGB color taken from the album artwork.
struct AlbumSwatch: Hashable, Sendable {
    static let neutral = Self(red: 0.22, green: 0.22, blue: 0.22)
    var red: Double
    var green: Double
    var blue: Double

    var color: Color { Color(.sRGB, red: red, green: green, blue: blue, opacity: 1) }
    var nsColor: NSColor { NSColor(srgbRed: red, green: green, blue: blue, alpha: 1) }

    var luminance: Double {
        func linear(_ channel: Double) -> Double {
            channel <= 0.04045 ? channel / 12.92 : pow((channel + 0.055) / 1.055, 2.4)
        }
        return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)
    }

    /// Choose whichever gives the higher contrast against the actual swatch.
    var foreground: NSColor { luminance >= 0.179 ? .black : .white }

    var hsb: (hue: Double, saturation: Double, brightness: Double) {
        let maximum = max(red, green, blue)
        let minimum = min(red, green, blue)
        let delta = maximum - minimum
        var hue = 0.0
        if delta > 0.0001 {
            if maximum == red { hue = (green - blue) / delta }
            else if maximum == green { hue = 2 + (blue - red) / delta }
            else { hue = 4 + (red - green) / delta }
            hue /= 6
            if hue < 0 { hue += 1 }
        }
        return (hue, maximum <= 0 ? 0 : delta / maximum, maximum)
    }

    func mixed(with other: AlbumSwatch, fraction: Double) -> AlbumSwatch {
        let f = min(1, max(0, fraction))
        return AlbumSwatch(red: red + (other.red - red) * f,
                           green: green + (other.green - green) * f,
                           blue: blue + (other.blue - blue) * f)
    }

    static func extract(from image: CGImage) -> AlbumSwatch? {
        let size = 32
        guard let space = CGColorSpace(name: CGColorSpace.sRGB),
              let context = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8,
                                      bytesPerRow: size * 4, space: space,
                                      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue |
                                          CGBitmapInfo.byteOrder32Big.rawValue) else { return nil }
        context.interpolationQuality = .medium
        context.draw(image, in: CGRect(x: 0, y: 0, width: size, height: size))
        guard let pixels = context.data?.assumingMemoryBound(to: UInt8.self) else { return nil }

        struct Bin {
            var count: Double = 0
            var red: Double = 0
            var green: Double = 0
            var blue: Double = 0
            mutating func add(_ swatch: AlbumSwatch) {
                count += 1
                red += swatch.red
                green += swatch.green
                blue += swatch.blue
            }
            var average: AlbumSwatch? {
                guard count > 0 else { return nil }
                return AlbumSwatch(red: red / count, green: green / count, blue: blue / count)
            }

        }

        let hueCount = 24
        let toneCount = 6
        let neutralOffset = hueCount * toneCount
        var bins = Array(repeating: Bin(), count: neutralOffset + toneCount)
        for offset in stride(from: 0, to: size * size * 4, by: 4) {
            let alpha = Double(pixels[offset + 3])
            guard alpha > 160 else { continue }
            let red = Double(pixels[offset]) / alpha
            let green = Double(pixels[offset + 1]) / alpha
            let blue = Double(pixels[offset + 2]) / alpha
            let swatch = AlbumSwatch(red: red, green: green, blue: blue)
            let parts = swatch.hsb
            let tone = parts.brightness * Double(toneCount - 1)
            let lowerTone = Int(tone)
            let upperTone = min(lowerTone + 1, toneCount - 1)
            let isNeutral = parts.saturation * parts.brightness < 0.025
            if isNeutral {
                bins[neutralOffset + lowerTone].add(swatch)
                if upperTone != lowerTone { bins[neutralOffset + upperTone].add(swatch) }
                continue
            }
            let hue = parts.hue * Double(hueCount)
            let lowerHue = Int(hue) % hueCount
            let upperHue = (lowerHue + 1) % hueCount
            // Overlapping buckets keep a large color region from losing its
            // votes merely because its shades straddle a quantization boundary.
            bins[lowerHue * toneCount + lowerTone].add(swatch)
            bins[upperHue * toneCount + lowerTone].add(swatch)
            if upperTone != lowerTone {
                bins[lowerHue * toneCount + upperTone].add(swatch)
                bins[upperHue * toneCount + upperTone].add(swatch)
            }
        }
        return bins.max { $0.count < $1.count }?.average
    }
}

final class Artwork {
    let image: NSImage
    let color: AlbumSwatch

    init(decoded: DecodedArtwork) {
        image = NSImage(cgImage: decoded.image, size: .zero)
        color = decoded.color
    }
}

struct DecodedArtwork {
    let image: CGImage
    let color: AlbumSwatch
}

enum ArtworkLoader {
    private static let session: URLSession = {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.urlCache = nil
        configuration.httpShouldSetCookies = false
        configuration.timeoutIntervalForRequest = 10
        configuration.timeoutIntervalForResource = 20
        return URLSession(configuration: configuration)
    }()

    static func load(_ url: URL) async throws -> DecodedArtwork {
        let (data, response) = try await session.data(from: url)
        try Task.checkCancellation()
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode),
              http.url?.scheme == "https", data.count <= 8 * 1024 * 1024,
              let source = CGImageSourceCreateWithData(data as CFData, nil),
              let image = CGImageSourceCreateThumbnailAtIndex(source, 0, [
                kCGImageSourceCreateThumbnailFromImageAlways: true,
                kCGImageSourceCreateThumbnailWithTransform: true,
                kCGImageSourceThumbnailMaxPixelSize: 448,
                kCGImageSourceShouldCacheImmediately: true
              ] as CFDictionary) else {
            throw URLError(.cannotDecodeContentData)
        }
        return DecodedArtwork(image: image, color: AlbumSwatch.extract(from: image) ?? .neutral)
    }
}
