import UIKit
import Capacitor
import AVFoundation

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        registerFounderEntitlementIfInitialLaunch()
        configureAudioSession()
        setupAudioInterruptionObserver()
        return true
    }

    private func registerFounderEntitlementIfInitialLaunch() {
        let defaults = UserDefaults.standard
        if defaults.string(forKey: "cortexwave_first_installed_version") == nil {
            let currentVersion = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0"
            defaults.set(currentVersion, forKey: "cortexwave_first_installed_version")
            if currentVersion == "1.0" || currentVersion == "1.0.0" {
                defaults.set(true, forKey: "cortexwave_founder_edition")
            }
        }
    }

    private func configureAudioSession() {
        do {
            let audioSession = AVAudioSession.sharedInstance()
            try audioSession.setCategory(.playback, mode: .default, options: [.allowBluetooth, .allowBluetoothA2DP])
            try audioSession.setActive(true)
        } catch {
            print("[CortexWave] Failed to set AVAudioSession category to playback: \(error)")
        }
    }

    private func setupAudioInterruptionObserver() {
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleAudioInterruption(notification:)),
            name: AVAudioSession.interruptionNotification,
            object: AVAudioSession.sharedInstance()
        )
    }

    @objc private func handleAudioInterruption(notification: Notification) {
        guard let userInfo = notification.userInfo,
              let typeValue = userInfo[AVAudioSessionInterruptionTypeKey] as? UInt,
              let type = AVAudioSession.InterruptionType(rawValue: typeValue) else {
            return
        }

        switch type {
        case .began:
            break
        case .ended:
            if let optionsValue = userInfo[AVAudioSessionInterruptionOptionKey] as? UInt {
                let options = AVAudioSession.InterruptionOptions(rawValue: optionsValue)
                if options.contains(.shouldResume) {
                    do {
                        try AVAudioSession.sharedInstance().setActive(true)
                        DispatchQueue.main.async {
                            self.notifyWebAudioResume()
                        }
                    } catch {
                        print("[CortexWave] Failed to reactivate AVAudioSession after interruption: \(error)")
                    }
                }
            }
        @unknown default:
            break
        }
    }

    private func notifyWebAudioResume() {
        let js = "if (window.audio && typeof window.audio.handleNativeAudioResume === 'function') { window.audio.handleNativeAudioResume(); }"
        if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
           let bridgeVC = windowScene.windows.first(where: { $0.isKeyWindow })?.rootViewController as? CAPBridgeViewController {
            bridgeVC.bridge?.webView?.evaluateJavaScript(js, completionHandler: nil)
        } else if let bridgeVC = window?.rootViewController as? CAPBridgeViewController {
            bridgeVC.bridge?.webView?.evaluateJavaScript(js, completionHandler: nil)
        }
    }

    func applicationWillResignActive(_ application: UIApplication) {
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        configureAudioSession()
    }

    func applicationWillTerminate(_ application: UIApplication) {
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}
