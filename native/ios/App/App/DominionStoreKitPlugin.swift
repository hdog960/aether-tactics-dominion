// Dominion v5.0 — StoreKit 2 bridge for permanent (non-consumable) cosmetic purchases.
//
// Contract with v50-store.js:
//   getProducts({ids})        -> {products:[{id,displayName,description,displayPrice,price,currencyCode,type}]}
//   purchase({id})            -> {status:'purchased'|'pending'|'cancelled'|'failed'|'unverified', id, transactionId?}
//   currentEntitlements()     -> {entitlements:[{id,transactionId,purchaseDate}]}   (verified, not revoked)
//   restore()                 -> AppStore.sync() then currentEntitlements()
//   event 'entitlementsChanged' whenever Transaction.updates delivers a change (refund, Ask to Buy approval, other device)
//
// Every entitlement the game honours comes from a transaction StoreKit has verified
// (JWS signature checked on device). Unverified results grant nothing.
import Foundation
import Capacitor
import StoreKit

@objc(DominionStoreKitPlugin)
public class DominionStoreKitPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "DominionStoreKitPlugin"
    public let jsName = "DominionStoreKit"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getProducts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "currentEntitlements", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise)
    ]

    private var updatesTask: Task<Void, Never>?
    private var cache: [String: Product] = [:]
    private var purchasing = false

    override public func load() {
        // Listen for transactions that complete outside a purchase call: Ask to Buy
        // approvals, purchases on another device, refunds and revocations.
        updatesTask = Task.detached { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let transaction) = result {
                    await transaction.finish()
                }
                await MainActor.run { self?.notifyListeners("entitlementsChanged", data: [:]) }
            }
        }
    }

    deinit { updatesTask?.cancel() }

    @objc func getProducts(_ call: CAPPluginCall) {
        let ids = (call.getArray("ids") ?? []).compactMap { $0 as? String }
        Task { @MainActor in
            do {
                let products = try await Product.products(for: ids)
                var out: [[String: Any]] = []
                for product in products {
                    self.cache[product.id] = product
                    out.append([
                        "id": product.id,
                        "displayName": product.displayName,
                        "description": product.description,
                        "displayPrice": product.displayPrice,
                        "price": NSDecimalNumber(decimal: product.price).doubleValue,
                        "currencyCode": product.priceFormatStyle.currencyCode,
                        "type": product.type == .nonConsumable ? "nonConsumable" : "other"
                    ])
                }
                call.resolve(["products": out])
            } catch {
                call.reject("The App Store product list is unavailable.", nil, error)
            }
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        guard let id = call.getString("id"), !id.isEmpty else {
            call.reject("Missing product id")
            return
        }
        Task { @MainActor in
            if self.purchasing {
                call.resolve(["status": "failed", "id": id, "message": "busy"])
                return
            }
            self.purchasing = true
            defer { self.purchasing = false }
            do {
                var product = self.cache[id]
                if product == nil { product = try await Product.products(for: [id]).first }
                guard let product = product else {
                    call.resolve(["status": "failed", "id": id, "message": "product not found"])
                    return
                }
                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    switch verification {
                    case .verified(let transaction):
                        await transaction.finish()
                        call.resolve(["status": "purchased", "id": id, "transactionId": String(transaction.id)])
                    case .unverified:
                        // Never unlock content from a transaction StoreKit could not verify.
                        call.resolve(["status": "unverified", "id": id])
                    }
                case .pending:
                    call.resolve(["status": "pending", "id": id])
                case .userCancelled:
                    call.resolve(["status": "cancelled", "id": id])
                @unknown default:
                    call.resolve(["status": "failed", "id": id])
                }
            } catch {
                call.resolve(["status": "failed", "id": id, "message": error.localizedDescription])
            }
        }
    }

    @objc func currentEntitlements(_ call: CAPPluginCall) {
        Task {
            call.resolve(["entitlements": await Self.verifiedEntitlements()])
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task {
            // AppStore.sync asks the user to sign in if needed; a cancelled sign-in is not an error for the game.
            do { try await AppStore.sync() } catch { }
            call.resolve(["entitlements": await Self.verifiedEntitlements()])
        }
    }

    private static func verifiedEntitlements() async -> [[String: Any]] {
        var out: [[String: Any]] = []
        for await result in Transaction.currentEntitlements {
            guard case .verified(let transaction) = result, transaction.revocationDate == nil else { continue }
            out.append([
                "id": transaction.productID,
                "transactionId": String(transaction.id),
                "purchaseDate": transaction.purchaseDate.timeIntervalSince1970 * 1000
            ])
        }
        return out
    }
}
