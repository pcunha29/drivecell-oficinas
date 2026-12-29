// Refaz o código QR do WhatsApp (src/components/marketing/whatsapp-qr.tsx). Só macOS, sem dependências.
// Uso: swift scripts/qr-whatsapp.swift "<QR_WHATSAPP_URL de src/lib/contact.ts>"
// Escreve o lado (em módulos) e o desenho para o atributo "d" do <path>.
import CoreImage
import Foundation

let filter = CIFilter(name: "CIQRCodeGenerator")!
filter.setValue(CommandLine.arguments[1].data(using: .utf8)!, forKey: "inputMessage")
filter.setValue("L", forKey: "inputCorrectionLevel")
let image = filter.outputImage!
let side = Int(image.extent.width)
var pixels = [UInt8](repeating: 0, count: side * side * 4)
CIContext(options: [.useSoftwareRenderer: true]).render(
  image, toBitmap: &pixels, rowBytes: side * 4, bounds: image.extent, format: .RGBA8,
  colorSpace: CGColorSpaceCreateDeviceRGB())

var path = ""
for y in 0..<side {
  var x = 0
  while x < side {
    var run = 0
    while x + run < side && pixels[(y * side + x + run) * 4] < 128 { run += 1 }
    if run > 0 { path += "M\(x) \(y)h\(run)v1h-\(run)z" }
    x += max(run, 1)
  }
}
print(side)
print(path)
