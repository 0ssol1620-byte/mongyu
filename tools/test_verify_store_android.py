import importlib.util
from pathlib import Path
import subprocess
import unittest
from unittest.mock import patch


spec = importlib.util.spec_from_file_location(
    'verify_store_android', Path(__file__).with_name('verify-store-android.py'))
verify = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verify)


class SystemReadinessTests(unittest.TestCase):
    def test_waits_for_boot_and_package_manager(self):
        responses = iter(['device', '', '0', 'running', '123', '',
                          'device', '', '1', 'stopped', '123', 'package:/system/framework/framework-res.apk'])
        with patch.object(verify, 'adb', side_effect=lambda *a, **kw: next(responses)), \
             patch.object(verify.time, 'sleep') as sleep:
            verify.wait_for_system()
        sleep.assert_called_once_with(2)

    def test_adb_timeout_reports_readiness_failure(self):
        with patch.object(verify, 'adb', side_effect=subprocess.TimeoutExpired('adb', 5)), \
             patch.object(verify.time, 'monotonic', side_effect=[0, 0, 2]), \
             patch.object(verify.time, 'sleep'):
            with self.assertRaisesRegex(RuntimeError, 'readiness timed out'):
                verify.wait_for_system(timeout=1)

    def test_system_anr_event_fails_but_other_process_does_not(self):
        with patch.object(verify, 'adb', return_value='I am_anr: [0,123,com.example.app,0,Input dispatching timed out]'):
            verify.check_system_anr()
        for process in ('system_server', 'system', 'android', 'com.android.systemui'):
            with self.subTest(process=process), patch.object(
                    verify, 'adb', return_value=f'I am_anr: [0,123,{process},0,Input dispatching timed out]'):
                with self.assertRaisesRegex(RuntimeError, 'System process ANR detected'):
                    verify.check_system_anr()

    def test_system_anr_dialog_fails(self):
        with patch.object(verify, 'adb', return_value=''):
            with self.assertRaisesRegex(RuntimeError, 'ANR dialog'):
                verify.check_system_anr(["System UI isn't responding"])

    def test_anr_is_not_retried_as_readiness(self):
        with patch.object(verify, 'adb', side_effect=['device', 'I am_anr: [0,123,system_server,0,timeout]']):
            with self.assertRaisesRegex(RuntimeError, 'System process ANR'):
                verify.wait_for_system()


if __name__ == '__main__':
    unittest.main()
