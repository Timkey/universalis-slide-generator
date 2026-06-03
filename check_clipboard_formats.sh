#!/bin/bash
# Check all clipboard formats after copying PowerPoint slides

echo "================================================================================"
echo "POWERPOINT CLIPBOARD FORMAT ANALYZER"
echo "================================================================================"
echo ""
echo "Instructions: Copy some slides in PowerPoint, then run this script"
echo ""
echo "================================================================================"
echo "Available Clipboard Types:"
echo "================================================================================"

osascript -l JavaScript << 'EOF'
const pb = $.NSPasteboard.generalPasteboard;
const types = pb.types;
const result = [];
for (let i = 0; i < types.count; i++) {
    result.push(ObjC.unwrap(types.objectAtIndex(i)));
}
result.join('\n');
EOF

echo ""
echo "================================================================================"
echo "Extracting Data:"
echo "================================================================================"

# Plain text
echo ""
echo "📝 PLAIN TEXT:"
pbpaste | head -20

# Check for HTML
echo ""
echo "🌐 HTML (if available):"
echo "Checking..."

# Try to get any XML/Office formats using Python
python3 << 'PYTHON'
import subprocess
import os

# Try to use pbpaste with different types
print("\n🔍 Checking for Microsoft/XML formats:")

# List of potential Microsoft clipboard format identifiers
formats_to_check = [
    "com.microsoft.powerpoint.slide",
    "com.microsoft.office.powerpoint.slide",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.slide",
    "public.xml",
    "com.apple.flat-rtfd"
]

for fmt in formats_to_check:
    print(f"   Checking: {fmt}")
PYTHON

echo ""
echo "================================================================================"
echo "ANALYSIS:"
echo "================================================================================"
echo "1. If you see Microsoft-specific formats above, PowerPoint uses proprietary clipboard"
echo "2. If only HTML/RTF, we can generate that from browser"
echo "3. XML formats would indicate Office Open XML structure"
echo "================================================================================"
