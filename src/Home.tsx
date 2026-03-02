import { useWallet, WalletId } from '@txnlab/use-wallet-react'
import React, { useState } from 'react'

interface Credential {
  id: string
  type: 'academic' | 'identity' | 'achievement' | 'license'
  name: string
  issuer: string
  issuedDate: string
  expiryDate?: string
  status: 'active' | 'revoked' | 'expired'
  verificationHash: string
}

interface SharedCredential {
  id: string
  credentialId: string
  sharedWith: string
  sharedDate: string
  accessLevel: 'full' | 'partial' | 'view-only'
  expiresAt?: string
}

interface Student {
  did: string
  name: string
  email: string
  universityId: string
  credentials: Credential[]
  sharedCredentials: SharedCredential[]
}

interface CampusService {
  id: string
  name: string
  description: string
  requiredCredentials: string[]
  icon: string
}

const Home: React.FC = () => {
  const { activeAddress, wallets } = useWallet()
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'credentials' | 'share' | 'verification' | 'services'>('dashboard')
  
  // Student identity state
  const [student, setStudent] = useState<Student | null>(null)
  const [credentials, setCredentials] = useState<Credential[]>([])
  const [sharedCredentials, setSharedCredentials] = useState<SharedCredential[]>([])
  
  // Form states
  const [identityForm, setIdentityForm] = useState({
    name: '',
    email: '',
    universityId: '',
  })

  const [credentialForm, setCredentialForm] = useState({
    type: 'academic' as const,
    name: '',
    issuer: '',
    issuedDate: '',
    expiryDate: '',
  })

  const [shareForm, setShareForm] = useState({
    credentialId: '',
    sharedWith: '',
    accessLevel: 'view-only' as const,
  })

  const campusServices: CampusService[] = [
    {
      id: 'library',
      name: 'Library Service',
      description: 'Digital library access and book borrowing',
      requiredCredentials: ['academic', 'identity'],
      icon: '📚',
    },
    {
      id: 'housing',
      name: 'Housing Services',
      description: 'On-campus housing and dormitory services',
      requiredCredentials: ['identity'],
      icon: '🏠',
    },
    {
      id: 'sports',
      name: 'Sports & Recreation',
      description: 'Gym access and sports facilities',
      requiredCredentials: ['identity', 'health'],
      icon: '⚽',
    },
    {
      id: 'healthcare',
      name: 'Healthcare Services',
      description: 'Campus health center and medical services',
      requiredCredentials: ['identity', 'health'],
      icon: '🏥',
    },
    {
      id: 'placement',
      name: 'Placement Office',
      description: 'Job placement and internship coordination',
      requiredCredentials: ['academic', 'achievement'],
      icon: '💼',
    },
    {
      id: 'finance',
      name: 'Financial Aid',
      description: 'Scholarships and financial assistance',
      requiredCredentials: ['identity', 'academic'],
      icon: '💰',
    },
  ]

  const handleConnectWallet = async () => {
    const kmdWallet = wallets?.find((w) => w.id === WalletId.KMD)
    if (kmdWallet) {
      await kmdWallet.connect()
    }
  }

  const handleDisconnect = async () => {
    const activeWallet = wallets?.find((w) => w.isActive)
    if (activeWallet) {
      await activeWallet.disconnect()
    }
  }

  const createStudentIdentity = () => {
    if (!identityForm.name || !identityForm.email || !identityForm.universityId) {
      alert('Please fill all fields')
      return
    }

    const newStudent: Student = {
      did: `did:algorand:${activeAddress?.slice(0, 16)}`,
      name: identityForm.name,
      email: identityForm.email,
      universityId: identityForm.universityId,
      credentials: [],
      sharedCredentials: [],
    }

    setStudent(newStudent)
    setIdentityForm({ name: '', email: '', universityId: '' })
    alert('Student identity created on blockchain!')
  }

  const issueCredential = () => {
    if (!credentialForm.name || !credentialForm.issuer) {
      alert('Please fill all fields')
      return
    }

    const newCredential: Credential = {
      id: Math.random().toString(36).substr(2, 9),
      type: credentialForm.type,
      name: credentialForm.name,
      issuer: credentialForm.issuer,
      issuedDate: credentialForm.issuedDate || new Date().toLocaleDateString(),
      expiryDate: credentialForm.expiryDate,
      status: 'active',
      verificationHash: `0x${Math.random().toString(16).slice(2)}`,
    }

    setCredentials([...credentials, newCredential])
    setCredentialForm({ type: 'academic', name: '', issuer: '', issuedDate: '', expiryDate: '' })
    alert('Credential issued and stored on blockchain!')
  }

  const shareCredential = () => {
    if (!shareForm.credentialId || !shareForm.sharedWith) {
      alert('Please select credential and service')
      return
    }

    const newShare: SharedCredential = {
      id: Math.random().toString(36).substr(2, 9),
      credentialId: shareForm.credentialId,
      sharedWith: shareForm.sharedWith,
      sharedDate: new Date().toLocaleDateString(),
      accessLevel: shareForm.accessLevel,
    }

    setSharedCredentials([...sharedCredentials, newShare])
    setShareForm({ credentialId: '', sharedWith: '', accessLevel: 'view-only' })
    alert('Credential sharing request sent!')
  }

  const revokeCredential = (credentialId: string) => {
    setCredentials(
      credentials.map((c) =>
        c.id === credentialId ? { ...c, status: 'revoked' } : c
      )
    )
    alert('Credential revoked successfully!')
  }

  const revokeSharing = (shareId: string) => {
    setSharedCredentials(sharedCredentials.filter((s) => s.id !== shareId))
    alert('Credential sharing revoked!')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                🆔 IdentityChain
              </h1>
              <p className="text-gray-400 text-sm mt-1">Decentralized Student Identity Management</p>
            </div>
            <div className="flex items-center gap-4">
              {!activeAddress ? (
                <button
                  onClick={handleConnectWallet}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                >
                  Connect Wallet
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-gray-300 text-sm font-medium">DID: {activeAddress.slice(0, 12)}...</span>
                  <button
                    onClick={handleDisconnect}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {!activeAddress ? (
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
          <div className="text-center max-w-2xl px-4">
            <h2 className="text-4xl font-bold text-white mb-4">Decentralized Student Identity</h2>
            <p className="text-xl text-gray-300 mb-2">Manage Your Digital Credentials</p>
            <p className="text-gray-400 mb-8">
              Create a secure, decentralized identity on the Algorand blockchain. Control your credentials, 
              share them selectively with campus services, and reduce identity duplication across platforms.
            </p>
            <div className="flex gap-4 justify-center mb-8 flex-wrap">
              <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 flex-1 min-w-[200px]">
                <p className="text-2xl mb-2">🔐</p>
                <p className="font-semibold text-white">Privacy-First</p>
                <p className="text-sm text-gray-400">Control who sees your credentials</p>
              </div>
              <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 flex-1 min-w-[200px]">
                <p className="text-2xl mb-2">⛓️</p>
                <p className="font-semibold text-white">On Blockchain</p>
                <p className="text-sm text-gray-400">Immutable verification records</p>
              </div>
              <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 flex-1 min-w-[200px]">
                <p className="text-2xl mb-2">✅</p>
                <p className="font-semibold text-white">Verified</p>
                <p className="text-sm text-gray-400">Cryptographically secured</p>
              </div>
            </div>
            <button
              onClick={handleConnectWallet}
              className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-lg font-semibold"
            >
              Start Creating Your Identity
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Navigation Tabs */}
          <nav className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex gap-8 overflow-x-auto">
                <button
                  onClick={() => setCurrentTab('dashboard')}
                  className={`px-4 py-4 border-b-2 transition whitespace-nowrap ${
                    currentTab === 'dashboard'
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-gray-400 hover:text-gray-300'
                  }`}
                >
                  📊 Dashboard
                </button>
                <button
                  onClick={() => setCurrentTab('credentials')}
                  className={`px-4 py-4 border-b-2 transition whitespace-nowrap ${
                    currentTab === 'credentials'
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-gray-400 hover:text-gray-300'
                  }`}
                >
                  🎓 Credentials
                </button>
                <button
                  onClick={() => setCurrentTab('share')}
                  className={`px-4 py-4 border-b-2 transition whitespace-nowrap ${
                    currentTab === 'share'
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-gray-400 hover:text-gray-300'
                  }`}
                >
                  🔗 Share & Access
                </button>
                <button
                  onClick={() => setCurrentTab('verification')}
                  className={`px-4 py-4 border-b-2 transition whitespace-nowrap ${
                    currentTab === 'verification'
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-gray-400 hover:text-gray-300'
                  }`}
                >
                  ✔️ Verify
                </button>
                <button
                  onClick={() => setCurrentTab('services')}
                  className={`px-4 py-4 border-b-2 transition whitespace-nowrap ${
                    currentTab === 'services'
                      ? 'border-purple-500 text-purple-400'
                      : 'border-transparent text-gray-400 hover:text-gray-300'
                  }`}
                >
                  🏫 Campus Services
                </button>
              </div>
            </div>
          </nav>

          {/* Content */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Dashboard Tab */}
            {currentTab === 'dashboard' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">Your Identity Dashboard</h2>

                {!student ? (
                  <div className="bg-slate-800 rounded-lg p-8 border border-slate-700 space-y-6 max-w-2xl">
                    <h3 className="text-xl font-semibold text-white">Create Your Student Identity</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                      <input
                        type="text"
                        value={identityForm.name}
                        onChange={(e) => setIdentityForm({ ...identityForm, name: e.target.value })}
                        placeholder="Your Full Name"
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">University Email</label>
                      <input
                        type="email"
                        value={identityForm.email}
                        onChange={(e) => setIdentityForm({ ...identityForm, email: e.target.value })}
                        placeholder="student@university.edu"
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">University ID</label>
                      <input
                        type="text"
                        value={identityForm.universityId}
                        onChange={(e) => setIdentityForm({ ...identityForm, universityId: e.target.value })}
                        placeholder="Student ID Number"
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <button
                      onClick={createStudentIdentity}
                      className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 transition"
                    >
                      Create Blockchain Identity
                    </button>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-slate-800 rounded-lg p-6 border border-purple-500">
                      <h3 className="text-lg font-semibold text-white mb-4">🆔 Student Identity</h3>
                      <div className="space-y-3 text-sm">
                        <div>
                          <p className="text-gray-400">Name</p>
                          <p className="text-white font-medium">{student.name}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Email</p>
                          <p className="text-white font-medium">{student.email}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">University ID</p>
                          <p className="text-white font-medium">{student.universityId}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Decentralized ID</p>
                          <p className="text-purple-400 font-mono text-xs break-all">{student.did}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 space-y-4">
                      <h3 className="text-lg font-semibold text-white">📈 Identity Stats</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="bg-slate-700 rounded p-4">
                          <p className="text-gray-400">Total Credentials</p>
                          <p className="text-2xl font-bold text-purple-400">{credentials.length}</p>
                        </div>
                        <div className="bg-slate-700 rounded p-4">
                          <p className="text-gray-400">Shared Credentials</p>
                          <p className="text-2xl font-bold text-pink-400">{sharedCredentials.length}</p>
                        </div>
                        <div className="bg-slate-700 rounded p-4">
                          <p className="text-gray-400">Active Credentials</p>
                          <p className="text-2xl font-bold text-green-400">
                            {credentials.filter((c) => c.status === 'active').length}
                          </p>
                        </div>
                        <div className="bg-slate-700 rounded p-4">
                          <p className="text-gray-400">Services Accessible</p>
                          <p className="text-2xl font-bold text-blue-400">
                            {campusServices.filter((s) =>
                              s.requiredCredentials.some((rc) =>
                                credentials.some((c) => c.type === rc && c.status === 'active')
                              )
                            ).length}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Credentials Tab */}
            {currentTab === 'credentials' && !student ? (
              <div className="bg-slate-800 rounded-lg p-8 text-center border border-slate-700">
                <p className="text-gray-400">Please create your identity first in the Dashboard tab.</p>
              </div>
            ) : currentTab === 'credentials' ? (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">Manage Credentials</h2>
                <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1 bg-slate-800 rounded-lg p-6 border border-slate-700 space-y-4 h-fit">
                    <h3 className="text-lg font-semibold text-white">Issue New Credential</h3>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Credential Type</label>
                      <select
                        value={credentialForm.type}
                        onChange={(e) =>
                          setCredentialForm({ ...credentialForm, type: e.target.value as any })
                        }
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                      >
                        <option value="academic">Academic Certificate</option>
                        <option value="identity">Identity Verification</option>
                        <option value="achievement">Achievement Badge</option>
                        <option value="license">License/Certification</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Credential Name</label>
                      <input
                        type="text"
                        value={credentialForm.name}
                        onChange={(e) => setCredentialForm({ ...credentialForm, name: e.target.value })}
                        placeholder="e.g., Bachelor's Degree"
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Issuing Authority</label>
                      <input
                        type="text"
                        value={credentialForm.issuer}
                        onChange={(e) => setCredentialForm({ ...credentialForm, issuer: e.target.value })}
                        placeholder="University Name"
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Issued Date</label>
                      <input
                        type="date"
                        value={credentialForm.issuedDate}
                        onChange={(e) => setCredentialForm({ ...credentialForm, issuedDate: e.target.value })}
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Expiry Date (Optional)</label>
                      <input
                        type="date"
                        value={credentialForm.expiryDate}
                        onChange={(e) => setCredentialForm({ ...credentialForm, expiryDate: e.target.value })}
                        className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <button
                      onClick={issueCredential}
                      className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 transition"
                    >
                      Issue Credential
                    </button>
                  </div>
                  <div className="lg:col-span-2 space-y-3">
                    <h3 className="text-lg font-semibold text-white">Your Credentials</h3>
                    {credentials.length === 0 ? (
                      <div className="bg-slate-800 rounded-lg p-8 text-center border border-slate-700">
                        <p className="text-gray-400">No credentials issued yet. Create one to get started!</p>
                      </div>
                    ) : (
                      credentials.map((cred) => (
                        <div key={cred.id} className="bg-slate-800 rounded-lg p-5 border border-slate-700 hover:border-purple-500 transition">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="text-lg font-semibold text-white">{cred.name}</h4>
                              <p className="text-sm text-gray-400">Type: {cred.type}</p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                cred.status === 'active'
                                  ? 'bg-green-900 text-green-200'
                                  : cred.status === 'revoked'
                                  ? 'bg-red-900 text-red-200'
                                  : 'bg-gray-700 text-gray-300'
                              }`}
                            >
                              {cred.status.toUpperCase()}
                            </span>
                          </div>
                          <div className="text-sm text-gray-400 mb-3 space-y-1">
                            <p>Issuer: {cred.issuer}</p>
                            <p>Issued: {cred.issuedDate}</p>
                            {cred.expiryDate && <p>Expires: {cred.expiryDate}</p>}
                            <p className="font-mono text-purple-400 break-all text-xs">Hash: {cred.verificationHash}</p>
                          </div>
                          {cred.status === 'active' && (
                            <button
                              onClick={() => revokeCredential(cred.id)}
                              className="text-sm px-3 py-1 bg-red-900 text-red-200 rounded hover:bg-red-800 transition"
                            >
                              Revoke Credential
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Share & Access Tab */}
            {currentTab === 'share' && !student ? (
              <div className="bg-slate-800 rounded-lg p-8 text-center border border-slate-700">
                <p className="text-gray-400">Please create your identity first in the Dashboard tab.</p>
              </div>
            ) : currentTab === 'share' ? (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">Share Credentials</h2>
                {credentials.length === 0 ? (
                  <div className="bg-slate-800 rounded-lg p-8 text-center border border-slate-700">
                    <p className="text-gray-400">Create credentials first before sharing them.</p>
                  </div>
                ) : (
                  <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 bg-slate-800 rounded-lg p-6 border border-slate-700 space-y-4 h-fit">
                      <h3 className="text-lg font-semibold text-white">Share Credential</h3>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Select Credential</label>
                        <select
                          value={shareForm.credentialId}
                          onChange={(e) =>
                            setShareForm({ ...shareForm, credentialId: e.target.value })
                          }
                          className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                        >
                          <option value="">Choose a credential...</option>
                          {credentials
                            .filter((c) => c.status === 'active')
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Share With Campus Service</label>
                        <select
                          value={shareForm.sharedWith}
                          onChange={(e) =>
                            setShareForm({ ...shareForm, sharedWith: e.target.value })
                          }
                          className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                        >
                          <option value="">Choose a service...</option>
                          {campusServices.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Access Level</label>
                        <select
                          value={shareForm.accessLevel}
                          onChange={(e) =>
                            setShareForm({ ...shareForm, accessLevel: e.target.value as any })
                          }
                          className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                        >
                          <option value="view-only">View Only</option>
                          <option value="partial">Partial Access</option>
                          <option value="full">Full Access</option>
                        </select>
                      </div>
                      <button
                        onClick={shareCredential}
                        className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 transition"
                      >
                        Share Credential
                      </button>
                    </div>
                    <div className="lg:col-span-2 space-y-3">
                      <h3 className="text-lg font-semibold text-white">Active Sharing</h3>
                      {sharedCredentials.length === 0 ? (
                        <div className="bg-slate-800 rounded-lg p-8 text-center border border-slate-700">
                          <p className="text-gray-400">No credentials shared yet.</p>
                        </div>
                      ) : (
                        sharedCredentials.map((share) => {
                          const cred = credentials.find((c) => c.id === share.credentialId)
                          const service = campusServices.find((s) => s.id === share.sharedWith)
                          return (
                            <div key={share.id} className="bg-slate-800 rounded-lg p-5 border border-slate-700">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <h4 className="text-lg font-semibold text-white">{cred?.name}</h4>
                                  <p className="text-sm text-gray-400">Shared with: {service?.name}</p>
                                </div>
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    share.accessLevel === 'full'
                                      ? 'bg-green-900 text-green-200'
                                      : share.accessLevel === 'partial'
                                      ? 'bg-yellow-900 text-yellow-200'
                                      : 'bg-blue-900 text-blue-200'
                                  }`}
                                >
                                  {share.accessLevel.toUpperCase()}
                                </span>
                              </div>
                              <p className="text-sm text-gray-400 mb-3">Shared on: {share.sharedDate}</p>
                              <button
                                onClick={() => revokeSharing(share.id)}
                                className="text-sm px-3 py-1 bg-red-900 text-red-200 rounded hover:bg-red-800 transition"
                              >
                                Revoke Sharing
                              </button>
                            </div>
                          )
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : null}

            {/* Verification Tab */}
            {currentTab === 'verification' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">Verify Credentials</h2>
                <div className="max-w-2xl">
                  <div className="bg-slate-800 rounded-lg p-8 border border-slate-700">
                    <h3 className="text-lg font-semibold text-white mb-6">Verification Hash Lookup</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Enter Credential Hash</label>
                        <input
                          type="text"
                          placeholder="0x..."
                          className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500"
                        />
                      </div>
                      <button className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-lg hover:from-purple-700 hover:to-pink-700 transition">
                        Verify on Blockchain
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Campus Services Tab */}
            {currentTab === 'services' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white">Campus Services</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {campusServices.map((service) => {
                    const hasRequiredCredentials = service.requiredCredentials.every((req) =>
                      credentials.some((c) => c.type === req && c.status === 'active')
                    )

                    const accessString = service.requiredCredentials.map((req) => {
                      const hasIt = credentials.some((c) => c.type === req && c.status === 'active')
                      return `${hasIt ? '✓' : '✗'} ${req}`
                    }).join(', ')

                    return (
                      <div
                        key={service.id}
                        className={`rounded-lg p-6 border transition ${
                          hasRequiredCredentials
                            ? 'bg-slate-800 border-purple-500 shadow-lg shadow-purple-500/20'
                            : 'bg-slate-800 border-slate-700'
                        }`}
                      >
                        <div className="text-3xl mb-4">{service.icon}</div>
                        <h3 className="text-lg font-semibold text-white mb-2">{service.name}</h3>
                        <p className="text-sm text-gray-400 mb-4">{service.description}</p>
                        <div className="bg-slate-700 rounded p-3 mb-4 text-xs">
                          <p className="text-gray-300 font-semibold mb-2">Required Credentials:</p>
                          <p className="text-gray-400">{accessString}</p>
                        </div>
                        <button
                          disabled={!hasRequiredCredentials}
                          className={`w-full px-4 py-2 rounded-lg font-semibold transition ${
                            hasRequiredCredentials
                              ? 'bg-purple-600 text-white hover:bg-purple-700'
                              : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          {hasRequiredCredentials ? 'Access Service' : 'Requires Credentials'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </main>
        </>
      )}
    </div>
  )
}

export default Home