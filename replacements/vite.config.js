import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { calloriaGLBWorldPlugin } from './build/calloria-glb-world-plugin.js';
import { calloriaMeshoptRuntimePlugin } from './build/calloria-meshopt-runtime-plugin.js';
import { calloriaStaticGLBStaffPlugin } from './build/calloria-static-glb-staff-plugin.mjs';
import { calloriaCC0StaffGLBBundlePlugin } from './build/calloria-cc0-staff-glb-bundle-plugin.mjs';
import { calloriaCustomerAvatarPlugin } from './build/calloria-customer-avatar-plugin.js';
import { calloriaCustomerWorldPlugin } from './build/calloria-customer-world-plugin.js';
import { calloriaSupervisorInterventionPlugin } from './build/calloria-supervisor-intervention-plugin.js';
import { calloriaSupervisorCaseBridgePlugin } from './build/calloria-supervisor-case-bridge-plugin.js';
import { calloriaFirstShiftGameplayPlugin } from './build/calloria-first-shift-gameplay-plugin.js';
import { calloriaThirdPersonPlayerPlugin } from './build/calloria-third-person-player-plugin.mjs';
import { calloriaWorkstationExperiencePlugin } from './build/calloria-workstation-experience-plugin.mjs';
import { calloriaCC0OfficeLobbyPlugin } from './build/calloria-cc0-office-lobby-plugin.mjs';
import { calloriaErgonomicOfficeChairsPlugin } from './build/calloria-ergonomic-office-chairs-plugin.mjs';
import { calloriaCC0LobbyGreeneryPlugin } from './build/calloria-cc0-lobby-greenery-plugin.mjs';
import { calloriaGlazedDepartmentPartitionsPlugin } from './build/calloria-glazed-department-partitions-plugin.mjs';
import { calloriaOJTGLBActivationPlugin } from './build/calloria-ojt-glb-activation-plugin.mjs';
import { calloriaFirstWorkingShiftV44Plugin } from './build/calloria-first-working-shift-v4-4-plugin.mjs';
import { calloriaMobileResponsiveRepairPlugin } from './build/calloria-mobile-responsive-repair-v6-10.mjs';
import { calloriaRuffNeckServiceOperationsPluginV686 } from './build/calloria-ruffneck-service-operations-v6-86.mjs';
import { calloriaCareerDevelopmentPluginV688 } from './build/calloria-career-development-v6-88.mjs';
import { calloriaPublicExperienceHubPlugin } from './build/calloria-public-experience-hub-v6-55.mjs';
import { calloriaRuffNeckDiscoveryGuidePlugin } from './build/calloria-ruffneck-discovery-guide-v6-56.mjs';
import { calloriaSeamlessProductHandoffPlugin } from './build/calloria-seamless-product-handoff-v6-57.mjs';
import { calloriaTryItStudioPlugin } from './build/calloria-try-it-studio-v6-58.mjs';
import { calloriaWorkforceDevelopmentSuitePluginsV8 } from './build/calloria-workforce-development-suite-v8.mjs';
import { calloriaProductionIntegrationGatePluginV8 } from './build/calloria-production-integration-gate-v8.mjs';
import { calloriaWorkforceCloudRecoveryPortabilityPluginV809 } from './build/calloria-workforce-cloud-recovery-portability-v809.mjs';
import { calloriaShiftPerformanceLedgerPluginV813 } from './build/calloria-shift-performance-ledger-v813.mjs';
import { calloriaMobileFirstRebuildPluginV814 } from './build/calloria-mobile-first-rebuild-v814.mjs';
import { calloriaAssessmentMobileV8144Plugin } from './build/calloria-assessment-mobile-v8144.mjs';
import { calloriaAgentDeskMobileV8150Plugin } from './build/calloria-agent-desk-mobile-v8150.mjs';
import { calloriaAgentDeskMobileV8151Plugin } from './build/calloria-agent-desk-mobile-v8151.mjs';
import { calloriaCaseCrmMobileV8152Plugin } from './build/calloria-case-crm-mobile-v8152.mjs';
import { calloriaKnowledgeOperationsMobileV8154Plugin } from './build/calloria-knowledge-operations-mobile-v8154.mjs';
import { calloriaWorkforceControlMobileV8155Plugin } from './build/calloria-workforce-control-mobile-v8155.mjs';
import { calloriaPerformanceCareerMobileV8156Plugin } from './build/calloria-performance-career-mobile-v8156.mjs';
import { calloriaRoutingControlMobileV8157Plugin } from './build/calloria-routing-control-mobile-v8157.mjs';
import { calloriaVoicePracticeMobileV8158Plugin } from './build/calloria-voice-practice-mobile-v8158.mjs';
import { calloriaOmnichannelInboxMobileV8159Plugin } from './build/calloria-omnichannel-inbox-mobile-v8159.mjs';
import { calloriaSalesDeskMobileV8160Plugin } from './build/calloria-sales-desk-mobile-v8160.mjs';
import { calloriaSupportRouterMobileV8161Plugin } from './build/calloria-support-router-mobile-v8161.mjs';
import { calloriaOperationsIntelligenceMobileV8162Plugin } from './build/calloria-operations-intelligence-mobile-v8162.mjs';
import { calloriaCustomerCareMobileV8164Plugin } from './build/calloria-customer-care-mobile-v8164.mjs';
import { calloriaAssetInspectorMobileV8165Plugin } from './build/calloria-asset-inspector-mobile-v8165.mjs';
import { calloriaVoiceOperationsMobileV8166Plugin } from './build/calloria-voice-operations-mobile-v8166.mjs';
import { calloriaCoreSimulatorMobileV8167Plugin } from './build/calloria-core-simulator-mobile-v8167.mjs';
import { calloriaOrganizationAdminMobileV8168Plugin } from './build/calloria-organization-admin-mobile-v8168.mjs';
import { calloriaSupervisorCommandCentreMobileV8170Plugin } from './build/calloria-supervisor-command-centre-mobile-v8170.mjs';
import { calloriaUnity6IntegrationPlugin } from './build/calloria-unity6-integration-v82026.mjs';
import { calloriaUnity6OjtEvidencePlugin } from './build/calloria-unity6-ojt-evidence-v82027.mjs';
export default defineConfig({
  base: '/',
  publicDir: 'public',
  appType: 'spa',
  plugins: [
    calloriaGLBWorldPlugin(),
    calloriaMeshoptRuntimePlugin(),
    calloriaStaticGLBStaffPlugin(),
    // Download and validate CC0 staff GLBs before the OJT runtime checks them.
    calloriaCC0StaffGLBBundlePlugin(),
    calloriaCustomerAvatarPlugin(),
    calloriaCustomerWorldPlugin(),
    calloriaSupervisorInterventionPlugin(),
    calloriaSupervisorCaseBridgePlugin(),
    calloriaFirstShiftGameplayPlugin(),
    calloriaThirdPersonPlayerPlugin(),
    calloriaWorkstationExperiencePlugin(),
    calloriaCC0OfficeLobbyPlugin(),
    calloriaErgonomicOfficeChairsPlugin(),
    calloriaCC0LobbyGreeneryPlugin(),
    calloriaGlazedDepartmentPartitionsPlugin(),
    // Keep GLB/OJT activation after all world and office transforms.
    calloriaOJTGLBActivationPlugin(),
    calloriaFirstWorkingShiftV44Plugin(),
    calloriaMobileResponsiveRepairPlugin(),
    calloriaRuffNeckServiceOperationsPluginV686(),
    calloriaCareerDevelopmentPluginV688(),
    calloriaPublicExperienceHubPlugin(),
    calloriaRuffNeckDiscoveryGuidePlugin(),
    calloriaSeamlessProductHandoffPlugin(),
    calloriaTryItStudioPlugin(),
    // v8.0 owns the digital/workforce chain in one deterministic registration group.
    ...calloriaWorkforceDevelopmentSuitePluginsV8(),
    // v8.9 adds portability after the v8.8 recovery checklist transform.
    calloriaWorkforceCloudRecoveryPortabilityPluginV809(),
    // v8.13 records a privacy-filtered shift work ledger after operations are completed.
    calloriaShiftPerformanceLedgerPluginV813(),
    // Fail configuration/build when a required suite plugin or application entry is missing.
    calloriaProductionIntegrationGatePluginV8(),
    // v8.14 shared responsive layer for every HTML entry.
    calloriaMobileFirstRebuildPluginV814(),
    // v8.14.4 focused recruitment assessment and offer mobile layout.
    calloriaAssessmentMobileV8144Plugin(),
    // v8.15.0 employed-agent workbench and queue-selection mobile flow.
    calloriaAgentDeskMobileV8150Plugin(),
    // v8.15.1 accessible Agent Desk nav and full-height manual-interaction composer.
    calloriaAgentDeskMobileV8151Plugin(),
    // v8.15.2 adds mobile navigation and list/detail flows to Case Desk + Customer 360.
    calloriaCaseCrmMobileV8152Plugin(),
    // v8.15.4 adds mobile navigation and a list/editor flow to Knowledge Operations.
    calloriaKnowledgeOperationsMobileV8154Plugin(),
    // v8.15.5 makes the existing Workforce Control screen usable on phones.
    calloriaWorkforceControlMobileV8155Plugin(),
    // v8.15.6 makes staff performance, QA and career workflows usable on phones.
    calloriaPerformanceCareerMobileV8156Plugin(),
    // v8.15.7 makes skills-based routing and queue-claim controls usable on phones.
    calloriaRoutingControlMobileV8157Plugin(),
    // v8.15.8 makes voice-practice conversation, coaching and ACW usable on phones.
    calloriaVoicePracticeMobileV8158Plugin(),
    // v8.15.9 makes the five transactional messaging inboxes work as mobile list/detail workspaces.
    calloriaOmnichannelInboxMobileV8159Plugin(),
    // v8.16.0 makes sales opportunity creation, pipeline selection and follow-up usable on phones.
    calloriaSalesDeskMobileV8160Plugin(),
    // v8.16.1 makes guest support intake, privacy notices and private case tracking usable on phones.
    calloriaSupportRouterMobileV8161Plugin(),
    // v8.16.2 makes aggregate operations reporting, channel trends and risk tables usable on phones.
    calloriaOperationsIntelligenceMobileV8162Plugin(),
    // v8.16.4 makes the public Customer Care assistant, product directory and case controls usable on phones.
    calloriaCustomerCareMobileV8164Plugin(),
    // v8.16.5 adds a phone-first asset library/detail flow without changing GLB inspection logic.
    calloriaAssetInspectorMobileV8165Plugin(),
    // v8.16.6 adapts the authenticated Voice Operations console for phone/tablet use.
    calloriaVoiceOperationsMobileV8166Plugin(),
    // v8.16.7 makes the core game shell navigation and immersive 3D HUD touch-first.
    calloriaCoreSimulatorMobileV8167Plugin(),
    // v8.16.8 adapts local/cloud organisation administration, roles and audit records for phones.
    calloriaOrganizationAdminMobileV8168Plugin(),
    // v8.17.0 adapts the integrated Supervisor Desk and Customer Promise Control views for phones.
    calloriaSupervisorCommandCentreMobileV8170Plugin(),
    // v8.20.26: Unity 6.3 LTS simulation adds digital live-chat support practice to inbound and outbound exercises.
    calloriaUnity6IntegrationPlugin(),
    // v8.20.27 records bounded Unity practice attempts as supplemental employee OJT evidence.
    calloriaUnity6OjtEvidencePlugin()
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: true,
    assetsInlineLimit: 4096,
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        customerCare: resolve(process.cwd(), 'customer-care.html'),
        caseDesk: resolve(process.cwd(), 'case-desk.html'),
        customer360: resolve(process.cwd(), 'customer-360.html'),
        agentDesk: resolve(process.cwd(), 'agent-desk.html'),
        workforce: resolve(process.cwd(), 'workforce.html'),
        performance: resolve(process.cwd(), 'performance.html'),
        salesDesk: resolve(process.cwd(), 'sales-desk.html'),
        supportRouter: resolve(process.cwd(), 'support-router.html'),
        routingControl: resolve(process.cwd(), 'routing-control.html'),
        voiceSimulator: resolve(process.cwd(), 'voice-simulator.html'),
        whatsappInbox: resolve(process.cwd(), 'whatsapp-inbox.html'),
        emailInbox: resolve(process.cwd(), 'email-inbox.html'),
        liveChatInbox: resolve(process.cwd(), 'live-chat-inbox.html'),
        socialInbox: resolve(process.cwd(), 'social-inbox.html'),
        voiceConsole: resolve(process.cwd(), 'voice-console.html'),
        smsInbox: resolve(process.cwd(), 'sms-inbox.html'),
        operationsIntelligence: resolve(process.cwd(), 'operations-intelligence.html'),
        knowledgeOperations: resolve(process.cwd(), 'knowledge-operations.html'),
        assetInspector: resolve(process.cwd(), 'asset-inspector.html'),
        calloriaChatWidget: resolve(process.cwd(), 'widgets/calloria-chat.js')
      },
      output: {
        entryFileNames(chunk) {
          return chunk.name === 'calloriaChatWidget'
            ? 'widgets/calloria-chat.js'
            : 'assets/[name]-[hash].js';
        },
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three-engine';
        }
      }
    }
  },
  server: { host: '0.0.0.0', port: 5173, strictPort: true },
  preview: { host: '0.0.0.0', port: 4173, strictPort: true }
});
