#!/usr/bin/env python3
"""
PowerPoint Clipboard Format Inspector
Examines what PowerPoint puts on clipboard when copying slides
"""

import subprocess
import sys

# JavaScript to get clipboard types and data using AppKit
js_get_types = '''
const pasteboard = $.NSPasteboard.generalPasteboard;
const types = pasteboard. types;
const typeArray = [];
for (let i = 0; i < types.count; i++) {
    typeArray.push(ObjC.unwrap(types.objectAtIndex(i)));
}
JSON.stringify(typeArray);
'''

# Get available types
result = subprocess.run(['osascript', '-l', 'JavaScript', '-e', js_get_types],
                       capture_output=True, text=True)

if result.returncode == 0:
    import json
    types = json.loads(result.stdout.strip())
    
    print("=" * 80)
    print("POWERPOINT CLIPBOARD FORMATS")
    print("=" * 80)
    print(f"\nFound {len(types)} clipboard types:\n")
    
    for i, clipboard_type in enumerate(types, 1):
        print(f"{i}. {clipboard_type}")
    
    print("\n" + "=" * 80)
    print("EXTRACTING KEY FORMATS")
    print("=" * 80)
    
    # Try to get HTML
    if 'public.html' in types or 'HTML' in types or 'com.apple.webarchive' in types:
        print("\n📄 HTML FORMAT FOUND - Extracting...")
        js_get_html = '''
        const pasteboard = $.NSPasteboard.generalPasteboard;
       const htmlData = pasteboard.stringForType("public.html");
        if (htmlData.js) {
            htmlData.js;
        } else {
            "No HTML data";
        }
        '''
        result = subprocess.run(['osascript', '-l', 'JavaScript', '-e', js_get_html],
                               capture_output=True, text=True)
        if result.returncode == 0 and result.stdout.strip() != "No HTML data":
            with open('powerpoint_clipboard.html', 'w') as f:
                f.write(result.stdout)
            print(f"   Saved to: powerpoint_clipboard.html ({len(result.stdout)} chars)")
    
    # Save plain text
    plain_text = subprocess.run(['pbpaste'], capture_output=True, text=True).stdout
    if plain_text.strip():
        with open('powerpoint_clipboard.txt', 'w') as f:
            f.write(plain_text)
        print(f"\n📝 PLAIN TEXT - Saved to: powerpoint_clipboard.txt ({len(plain_text)} chars)")
    
    print("\n" + "=" * 80)
    print("ANALYSIS COMPLETE")
    print("=" * 80)
    print("\nCheck the created files for PowerPoint's clipboard format.")
    print("Key question: Does PowerPoint use a special MIME type or just HTML?")
    
else:
    print("Error getting clipboard types:", result.stderr)
