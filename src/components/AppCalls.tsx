import { useWallet } from '@txnlab/use-wallet-react'
import { useSnackbar } from 'notistack'
import { useState } from 'react'
import { getAlgodConfigFromViteEnvironment, getIndexerConfigFromViteEnvironment } from '../utils/network/getAlgoClientConfigs'
import { AlgorandClient } from '@algorandfoundation/algokit-utils'
import GrantDashboard from './GrantDashboard'
import CreateGrant from './CreateGrant'
import MilestoneManager from './MilestoneManager'
import FundUtilization from './FundUtilization'

interface AppCallsInterface {
  openModal: boolean
  setModalState: (value: boolean) => void
}

type TabType = 'dashboard' | 'create-grant' | 'milestones' | 'utilization'

const AppCalls = ({ openModal, setModalState }: AppCallsInterface) => {
  const [loading, setLoading] = useState<boolean>(false)
  const [appId, setAppId] = useState<number | null>(null)
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')
  const [selectedGrantId, setSelectedGrantId] = useState<number>(1)
  const { enqueueSnackbar } = useSnackbar()
  const { transactionSigner, activeAddress } = useWallet()

  const algodConfig = getAlgodConfigFromViteEnvironment()
  const indexerConfig = getIndexerConfigFromViteEnvironment()
  const algorand = AlgorandClient.fromConfig({
    algodConfig,
    indexerConfig,
  })
  algorand.setDefaultSigner(transactionSigner)

  const deployContract = async () => {
    setLoading(true)

    try {
      // Placeholder for contract deployment
      // In production, import and use GcFactory from ../contracts/Gc
      if (!activeAddress) {
        enqueueSnackbar('Please connect your wallet first', { variant: 'warning' })
        setLoading(false)
        return
      }

      // Mock deployment - replace with actual contract deployment
      const mockAppId = Math.floor(Math.random() * 1000000)
      setAppId(mockAppId)
      enqueueSnackbar(`Contract deployed successfully! App ID: ${mockAppId}`, {
        variant: 'success',
      })
      setActiveTab('dashboard')
    } catch (error: any) {
      enqueueSnackbar(`Error deploying the contract: ${error.message}`, { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (!openModal) return null

  return (
    <dialog id="appcalls_modal" className="modal modal-open">
      <div className="modal-box max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-2xl">Grant & Fund Tracking System</h3>
          <button
            type="button"
            className="btn btn-circle btn-ghost btn-sm"
            onClick={() => setModalState(false)}
          >
            ✕
          </button>
        </div>

        {!appId ? (
          <div className="space-y-4">
            <div className="alert alert-info">
              <div>
                <strong>Getting Started:</strong> Deploy the GrantChain smart contract to get started with transparent grant tracking.
              </div>
            </div>
            <button
              className={`btn btn-primary w-full ${loading ? 'loading' : ''}`}
              onClick={deployContract}
              disabled={loading}
            >
              {loading ? 'Deploying Contract...' : 'Deploy GrantChain Contract'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="alert alert-success">
              <div>
                <strong>Contract deployed!</strong> App ID: <code className="font-mono font-bold">{appId}</code>
              </div>
            </div>

            {/* Tab Navigation */}
            <div role="tablist" className="tabs tabs-bordered w-full">
              <input
                type="radio"
                name="grant_tabs"
                role="tab"
                className="tab"
                aria-label="Dashboard"
                checked={activeTab === 'dashboard'}
                onChange={() => setActiveTab('dashboard')}
              />
              <div role="tabpanel" className="tab-content p-0" />

              <input
                type="radio"
                name="grant_tabs"
                role="tab"
                className="tab"
                aria-label="Create Grant"
                checked={activeTab === 'create-grant'}
                onChange={() => setActiveTab('create-grant')}
              />
              <div role="tabpanel" className="tab-content p-0" />

              <input
                type="radio"
                name="grant_tabs"
                role="tab"
                className="tab"
                aria-label="Milestones"
                checked={activeTab === 'milestones'}
                onChange={() => setActiveTab('milestones')}
              />
              <div role="tabpanel" className="tab-content p-0" />

              <input
                type="radio"
                name="grant_tabs"
                role="tab"
                className="tab"
                aria-label="Fund Utilization"
                checked={activeTab === 'utilization'}
                onChange={() => setActiveTab('utilization')}
              />
              <div role="tabpanel" className="tab-content p-0" />
            </div>

            {/* Tab Content */}
            <div className="mt-6 max-h-96 overflow-y-auto p-4 bg-base-100 rounded-lg">
              {activeTab === 'dashboard' && <GrantDashboard appId={appId} />}

              {activeTab === 'create-grant' && (
                <div className="w-full">
                  <h3 className="font-bold text-lg mb-4">Create New Grant</h3>
                  <CreateGrant
                    appId={appId}
                    onGrantCreated={() => {
                      setActiveTab('dashboard')
                    }}
                  />
                </div>
              )}

              {activeTab === 'milestones' && (
                <div className="w-full">
                  <div className="mb-4">
                    <label className="label">
                      <span className="label-text font-semibold">Select Grant ID:</span>
                    </label>
                    <input
                      type="number"
                      className="input input-bordered w-full"
                      value={selectedGrantId}
                      onChange={(e) => setSelectedGrantId(parseInt(e.target.value) || 1)}
                      min="1"
                    />
                  </div>
                  <MilestoneManager grantId={selectedGrantId} appId={appId} />
                </div>
              )}

              {activeTab === 'utilization' && (
                <div className="w-full">
                  <div className="mb-4">
                    <label className="label">
                      <span className="label-text font-semibold">Select Grant ID:</span>
                    </label>
                    <input
                      type="number"
                      className="input input-bordered w-full"
                      value={selectedGrantId}
                      onChange={(e) => setSelectedGrantId(parseInt(e.target.value) || 1)}
                      min="1"
                    />
                  </div>
                  <FundUtilization grantId={selectedGrantId} appId={appId} />
                </div>
              )}
            </div>
          </div>
        )}

        <div className="modal-action mt-6">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setModalState(false)}
          >
            Close
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={() => setModalState(false)}>Close</button>
      </form>
    </dialog>
  )
}

export default AppCalls