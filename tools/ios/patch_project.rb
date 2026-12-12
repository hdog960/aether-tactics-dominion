# Dominion v5.0 — add the app's own sources to the generated Xcode project (idempotent).
require 'xcodeproj'
project = Xcodeproj::Project.open('ios/App/App.xcodeproj')
target = project.targets.find { |t| t.name == 'App' } or abort('App target not found')
group = project.main_group.children.find { |g| g.respond_to?(:display_name) && g.display_name == 'App' } or abort('App group not found')

def ref_for(group, name)
  group.files.find { |f| f.path == name } || group.new_reference(name)
end

%w[DominionStoreKitPlugin.swift DominionAdsPlugin.swift MainViewController.swift].each do |f|
  ref = ref_for(group, f)
  target.source_build_phase.add_file_reference(ref, true) unless target.source_build_phase.files_references.include?(ref)
end
privacy = ref_for(group, 'PrivacyInfo.xcprivacy')
target.resources_build_phase.add_file_reference(privacy, true) unless target.resources_build_phase.files_references.include?(privacy)
ref_for(group, 'Dominion.storekit')   # referenced by the scheme for local StoreKit testing, not bundled

target.build_configurations.each do |c|
  s = c.build_settings
  s['IPHONEOS_DEPLOYMENT_TARGET'] = '15.0'
  s['MARKETING_VERSION'] = '5.0'
  s['CURRENT_PROJECT_VERSION'] = ENV['BUILD_NUMBER'] || '1'
  s['PRODUCT_BUNDLE_IDENTIFIER'] = 'com.hdog960.aetherdominion'
  s['TARGETED_DEVICE_FAMILY'] = '1'            # iPhone
  s['SWIFT_VERSION'] = '5.0'
  s['ENABLE_USER_SCRIPT_SANDBOXING'] = 'NO'
end
project.save

# Point the shared scheme at the StoreKit test file so purchases work in the Simulator without an account.
scheme_path = 'ios/App/App.xcodeproj/xcshareddata/xcschemes/App.xcscheme'
if File.exist?(scheme_path)
  xml = File.read(scheme_path)
  unless xml.include?('StoreKitConfigurationFileReference')
    xml.sub!(%r{(<LaunchAction[^>]*>)}m) { "#{$1}\n      <StoreKitConfigurationFileReference identifier = \"../../App/Dominion.storekit\">\n      </StoreKitConfigurationFileReference>" }
    File.write(scheme_path, xml)
  end
end
puts 'xcode project patched'
