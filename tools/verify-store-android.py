#!/usr/bin/env python3
"""Smoke test the bundle-derived APK through the Android accessibility tree."""
from http.client import HTTPConnection, HTTPException
from pathlib import Path
import json
import re
import subprocess
import sys
import time
from xml.etree import ElementTree as Xml


PACKAGE = 'org.quadrift.mongyu.preview.r82'
DEVICE_TREE = '/sdcard/mongyu-store-qa.xml'
OUTPUT = Path('ci/store-device')


def adb(*args, check=True, timeout=40):
    return subprocess.run(['adb', *args], capture_output=True, text=True,
                          check=check, timeout=timeout).stdout.strip()


def check_system_anr(labels=()):
    # am_anr records include the process name as the third comma-separated field.
    events = adb('logcat', '-b', 'events', '-d', '-v', 'brief',
                 'am_anr:I', '*:S', timeout=10)
    system_process = r'(?:system|system_server|android|com\.android\.systemui)'
    for line in events.splitlines():
        if re.search(r'\bam_anr\b.*\[\s*\d+\s*,\s*\d+\s*,\s*' + system_process + r'\s*,', line, re.I):
            raise RuntimeError(f'System process ANR detected: {line}')
    for label in labels:
        if re.search(r"\b(?:system(?: ui|_server)?|android|com\.android\.systemui)\b.*(?:isn.t responding|has stopped responding)", label, re.I):
            raise RuntimeError(f'System process ANR dialog detected: {label}')


def wait_for_system(timeout=180):
    deadline = time.monotonic() + timeout
    last = 'ADB not ready'
    while time.monotonic() < deadline:
        try:
            if adb('get-state', timeout=5) != 'device':
                raise RuntimeError('ADB device not online')
            check_system_anr()
            boot = adb('shell', 'getprop', 'sys.boot_completed', timeout=5)
            animation = adb('shell', 'getprop', 'init.svc.bootanim', timeout=5)
            system = adb('shell', 'pidof', 'system_server', check=False, timeout=5)
            package = adb('shell', 'pm', 'path', 'android', check=False, timeout=5)
            if boot == '1' and animation == 'stopped' and system and package.startswith('package:'):
                return
            last = f'boot={boot!r}, bootanim={animation!r}, system_server={system!r}, package_manager={package!r}'
        except (subprocess.SubprocessError, OSError) as exc:
            last = str(exc)
        except RuntimeError as exc:
            if 'ANR' in str(exc):
                raise
            last = str(exc)
        time.sleep(2)
    raise RuntimeError(f'Android system readiness timed out: {last}')


def wait_for_label(label, *, tap=False):
    deadline = time.monotonic() + 60
    found_labels = []
    while time.monotonic() < deadline:
        check_system_anr()
        dump = adb('shell', 'uiautomator', 'dump', DEVICE_TREE, check=False)
        if 'dumped' not in dump:
            time.sleep(0.3)
            continue
        tree = Xml.fromstring(adb('shell', 'cat', DEVICE_TREE))
        nodes = list(tree.iter('node'))
        found_labels = [value for node in nodes for value in (node.get('text'), node.get('content-desc')) if value]
        check_system_anr(found_labels)
        if "Quickstep isn't responding" in found_labels:
            press(next(node for node in nodes if node.get('text') == 'Close app'))
            time.sleep(0.8)
            continue
        # Android WebView folds CSS button glyphs into accessibility text.
        matched = next((node for node in nodes if node.get('package') == PACKAGE
                        and label in tuple((value or '').strip(' ↻◎◇⌂›→↗▸') for value in (node.get('text'), node.get('content-desc')))), None)
        if matched is not None:
            if tap:
                press(matched)
            return
        time.sleep(0.3)
    raise RuntimeError(f'Accessibility label {label!r} missing. Visible labels: {found_labels}')


def press(node):
    x1, y1, x2, y2 = map(int, re.findall(r'\d+', node.get('bounds')))
    adb('shell', 'input', 'tap', str((x1+x2)//2), str((y1+y2)//2))


def main(apk):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    wait_for_system()
    adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed')
    adb('install', '--no-incremental', '-r', apk)
    adb('shell', 'am', 'start', '-W', '-n', PACKAGE + '/org.quadrift.hddevelopment.MainActivity')
    wait_for_label('꿈속으로', tap=True)
    wait_for_label('첫 달리기 시작', tap=True)
    # The opening lasts about one second without input. A UI tree dump may
    # outlast it, so assert the stable failure screen and a fresh retry.
    wait_for_label('노란 발판을 밟을 때 점프!')
    wait_for_label('다시 달리기', tap=True)
    wait_for_label('다시 달리기')
    wait_for_label('구간 연습', tap=True)
    wait_for_label('일시정지 · 메뉴')
    check_system_anr()
    pid = adb('shell', 'pidof', PACKAGE)
    if not pid or adb('shell', 'getprop', 'ro.build.type') != 'user':
        raise RuntimeError('Expected a running game on a Play Store user image.')
    flags = adb('shell', 'dumpsys', 'package', PACKAGE)
    if re.search(r'\bDEBUGGABLE\b', flags):
        raise RuntimeError('The installed package is debuggable.')
    port = adb('forward', 'tcp:0', 'localabstract:webview_devtools_remote_' + pid)
    try:
        connection = HTTPConnection('127.0.0.1', int(port), timeout=3)
        try:
            connection.request('GET', '/json/list')
            exposed = connection.getresponse().status == 200
        except (OSError, HTTPException):
            exposed = False
        finally:
            connection.close()
    finally:
        adb('forward', '--remove', 'tcp:' + port)
    if exposed:
        raise RuntimeError('The game WebView exposes a DevTools endpoint.')
    with (OUTPUT / 'first-run.png').open('wb') as screenshot:
        subprocess.run(['adb', 'exec-out', 'screencap', '-p'], stdout=screenshot, check=True, timeout=20)
    report = {'package': PACKAGE, 'source': 'bundle-derived APK with temporary QA key',
              'testedLabels': ['꿈속으로', '첫 달리기 시작', '노란 발판을 밟을 때 점프!', '다시 달리기', '구간 연습', '일시정지 · 메뉴'],
              'idleLessonRequiresJump': True,
              'androidApi': int(adb('shell', 'getprop', 'ro.build.version.sdk')),
              'androidBuildType': 'user', 'webViewDevToolsAccessible': False, 'physicalDevice': False, 'passed': True}
    (OUTPUT / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
    print(json.dumps(report, ensure_ascii=False))


if __name__ == '__main__':
    main(sys.argv[1])
