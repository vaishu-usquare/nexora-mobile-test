'use client'

import '@rainbow-me/rainbowkit/styles.css'
import {
  RainbowKitProvider,
  getDefaultConfig,
} from '@rainbow-me/rainbowkit'

import {
  WagmiProvider,
} from 'wagmi'

import {
  // mainnet,
  // polygon,
  // arbitrum,
  bsc,
  bscTestnet,
  baseSepolia,
  base
} from 'wagmi/chains'

import { http } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactNode } from 'react'
import { CURRENT_ENVIRONMENT } from '@/config/api'
import MetaMaskProvider from './MetaMaskProvider'

// Create a client
const queryClient = new QueryClient()

const isLive = CURRENT_ENVIRONMENT === 'live'

// Inline configuration (no env dependency)
const WALLETCONNECT_PROJECT_ID = '8992daba154fc71928cf805137f0e3ca'
const APP_NAME = 'Nexora'

// Define transports (explicit RPCs improve reliability on mobile / WalletConnect)
const liveTransports = {
  // [mainnet.id]: http('https://eth.llamarpc.com'),
  // [polygon.id]: http('https://polygon-rpc.com'),
  // [arbitrum.id]: http('https://arb1.arbitrum.io/rpc'),
  [bsc.id]: http('https://bsc-dataseed1.bnbchain.org'),
  [base.id]: http('https://mainnet.base.org'),
}

const testTransports = {
  [bscTestnet.id]: http('https://bsc-testnet.publicnode.com'),
  [baseSepolia.id]: http('https://sepolia.base.org'),
}

// Setup wagmi config
const config = isLive
  ? getDefaultConfig({
      appName: APP_NAME,
      projectId: WALLETCONNECT_PROJECT_ID,
      chains: [bsc, base], //mainnet, polygon, arbitrum, 
      transports: liveTransports,
      ssr: true,
    })
  : getDefaultConfig({
      appName: APP_NAME,
      projectId: WALLETCONNECT_PROJECT_ID,
      chains: [bscTestnet, baseSepolia],
      transports: testTransports,
      ssr: true,
    })

interface Web3ProviderProps {
  children: ReactNode
}

export default function Web3Provider({ children }: Web3ProviderProps) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <MetaMaskProvider>
            {children}
          </MetaMaskProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}
