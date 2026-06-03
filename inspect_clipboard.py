#!/usr/bin/env python3
"""
Clipboard Inspector - Shows all available clipboard formats
"""
import subprocess
import sys

def get_clipboard_types():
    """Get all available clipboard types using osascript"""
    script = '''
    use framework "AppKit"
    
    set pb to current application's NSPasteboard's generalPasteboard()
    set theTypes to pb's types()
    
    set output to ""
    repeat with aType in theTypes
        set output to output & (aType as text) & linefeed
    end repeat
    
    return output
    '''
    
    try:
        result = subprocess.run(['osascript', '-l', 'JavaScript', '-e', script],
                              capture_output=True, text=True, check=True)
        return result.stdout
    except:
        # Try AppleScript instead
        script = '''
        tell application "System Events"
            set clipboardData to the clipboard
        end tell
        '''
        result = subprocess.run(['osascript', '-e', script],
                              capture_output=True, text=True)
        return result.stdout

def get_html_from_clipboard():
    """Try to get HTML from clipboard"""
    script = '''
    use framework "AppKit"
    
    set pb to current application's NSPasteboard's generalPasteboard()
    set htmlData to pb's stringForType:"public.html"
    
    if htmlData is not missing value then
        return htmlData as text
    else
        return "No HTML found"
    end if
    '''
    
    try:
        result = subprocess.run(['osascript', '-l', 'JavaScript', '-e', script],
                              capture_output=True, text=True)
        return result.stdout
    except Exception as e:
        return f"Error: {e}"

def get_rtf_from_clipboard():
    """Try to get RTF from clipboard"""
    script = '''
    use framework "AppKit"
    
    set pb to current application's NSPasteboard's generalPasteboard()
    set rtfData to pb's stringForType:"public.rtf"
    
    if rtfData is not missing value then
        return rtfData as text
    else
        return "No RTF found"
    end if
    '''
    
    try:
        result = subprocess.run(['osascript', '-l', 'JavaScript', '-e', script],
                              capture_output=True, text=True)
        return result.stdout
    except Exception as e:
        return f"Error: {e}"

if __name__ == '__main__':
    print("=" * 80)
    print("CLIPBOARD TYPE INSPECTOR")
    print("=" * 80)
    
    print("\n📋 Available Clipboard Types:")
    print("-" * 80)
    types = get_clipboard_types()
    print(types)
    
    print("\n📄 Plain Text Content:")
    print("-" * 80)
    plain = subprocess.run(['pbpaste'], capture_output=True, text=True).stdout
    print(plain[:500] if len(plain) > 500 else plain)
    
    print("\n🌐 HTML Content:")
    print("-" * 80)
    html = get_html_from_clipboard()
    print(html[:1000] if len(html) > 1000 else html)
    
    print("\n📝 RTF Content:")
    print("-" * 80)
    rtf = get_rtf_from_clipboard()
    print(rtf[:1000] if len(rtf) > 1000 else rtf)
