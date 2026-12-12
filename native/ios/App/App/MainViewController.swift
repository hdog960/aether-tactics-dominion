// Dominion v5.0 — registers the app's own Capacitor plugins (StoreKit 2 and rewarded ads).
import UIKit
import Capacitor

class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(DominionStoreKitPlugin())
        bridge?.registerPluginInstance(DominionAdsPlugin())
    }
}
