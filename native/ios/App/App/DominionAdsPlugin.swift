// Dominion v5.0 — optional rewarded ads through the Google Mobile Ads SDK (11.x API).
//
// Contract with v50-ads.js:
//   load()  -> {loaded: Bool}
//   show()  -> {rewarded: Bool, status: 'rewarded'|'closed'|'failed'|'nofill'|'busy'|'unavailable', rewardId}
//
// `rewarded` is true only when the SDK called userDidEarnRewardHandler before the ad
// was dismissed. Requests are non-personalized (npa=1) and limited to general-audience
// content; the app never requests App Tracking Transparency permission.
// Ad unit: Info.plist key DominionRewardedAdUnitID. Until the creator enters their own
// AdMob ids, Google's public TEST ids are used, which show test ads and earn nothing.
import Foundation
import Capacitor
import GoogleMobileAds

@objc(DominionAdsPlugin)
public class DominionAdsPlugin: CAPPlugin, CAPBridgedPlugin, GADFullScreenContentDelegate {
    public let identifier = "DominionAdsPlugin"
    public let jsName = "DominionAds"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "load", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "show", returnType: CAPPluginReturnPromise)
    ]

    private static let testRewardedUnit = "ca-app-pub-3940256099942544/1712485313"
    private var rewardedAd: GADRewardedAd?
    private var pendingCall: CAPPluginCall?
    private var earned = false
    private var started = false

    private var unitID: String {
        let configured = Bundle.main.object(forInfoDictionaryKey: "DominionRewardedAdUnitID") as? String ?? ""
        return configured.isEmpty ? Self.testRewardedUnit : configured
    }

    private func startIfNeeded(_ done: @escaping () -> Void) {
        if started { done(); return }
        started = true
        GADMobileAds.sharedInstance().requestConfiguration.maxAdContentRating = GADMaxAdContentRating.general
        GADMobileAds.sharedInstance().start { _ in done() }
    }

    private func loadAd(_ done: @escaping (Bool) -> Void) {
        let request = GADRequest()
        let extras = GADExtras()
        extras.additionalParameters = ["npa": "1"]   // non-personalized ads only
        request.register(extras)
        GADRewardedAd.load(withAdUnitID: unitID, request: request) { [weak self] ad, _ in
            self?.rewardedAd = ad
            self?.rewardedAd?.fullScreenContentDelegate = self
            done(ad != nil)
        }
    }

    @objc func load(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.startIfNeeded { self.loadAd { ok in call.resolve(["loaded": ok]) } }
        }
    }

    @objc func show(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if self.pendingCall != nil {
                call.resolve(["rewarded": false, "status": "busy"])
                return
            }
            let present: () -> Void = { [weak self] in
                guard let self = self, let ad = self.rewardedAd, let controller = self.bridge?.viewController else {
                    call.resolve(["rewarded": false, "status": "unavailable"])
                    return
                }
                self.pendingCall = call
                self.earned = false
                ad.present(fromRootViewController: controller) { [weak self] in
                    self?.earned = true
                }
            }
            if self.rewardedAd != nil {
                present()
            } else {
                self.startIfNeeded {
                    self.loadAd { ok in
                        if ok { present() } else { call.resolve(["rewarded": false, "status": "nofill"]) }
                    }
                }
            }
        }
    }

    public func adDidDismissFullScreenContent(_ ad: GADFullScreenPresentingAd) {
        finish(failed: false)
    }

    public func ad(_ ad: GADFullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) {
        finish(failed: true)
    }

    private func finish(failed: Bool) {
        let call = pendingCall
        pendingCall = nil
        rewardedAd = nil
        let rewarded = earned && !failed
        earned = false
        call?.resolve([
            "rewarded": rewarded,
            "status": failed ? "failed" : (rewarded ? "rewarded" : "closed"),
            "rewardId": UUID().uuidString
        ])
    }
}
