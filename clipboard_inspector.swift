import AppKit

let pasteboard = NSPasteboard.general
let types = pasteboard.types ?? []

print("================================================================================")
print("POWERPOINT CLIPBOARD FORMATS")
print("================================================================================")
print("\nFound \(types.count) clipboard types:\n")

for (index, type) in types.enumerated() {
    print("\(index + 1). \(type.rawValue)")
}

// Try to extract HTML if available
if let htmlData = pasteboard.data(forType: .html) {
    let htmlString = String(data: htmlData, encoding: .utf8) ?? "Could not decode"
    try? htmlString.write(toFile: "powerpoint_clipboard.html", atomically: true, encoding: .utf8)
    print("\n📄 HTML saved to: powerpoint_clipboard.html (\(htmlString.count) chars)")
}

// Plain text
if let plainText = pasteboard.string(forType: .string) {
    try? plainText.write(toFile: "powerpoint_clipboard.txt", atomically: true, encoding: .utf8)
    print("📝 Plain text saved to: powerpoint_clipboard.txt (\(plainText.count) chars)")
}

// RTF
if let rtfData = pasteboard.data(forType: .rtf) {
    try? rtfData.write(to: URL(fileURLWithPath: "powerpoint_clipboard.rtf"))
    print("📝 RTF saved to: powerpoint_clipboard.rtf (\(rtfData.count) bytes)")
}

print("\n================================================================================")
print("KEY FINDINGS:")
print("================================================================================")
print("1. Check which formats PowerPoint provides")
print("2. Examine the HTML structure if available") 
print("3. This will help us generate the right clipboard format in our app")
print("================================================================================")
