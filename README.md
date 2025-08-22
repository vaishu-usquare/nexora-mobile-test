# Nexora Frontend

**A comprehensive Next.js blockchain application for Web3 subscription management, node deployment, and team referral systems.**

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Project Structure](#project-structure)
- [Features](#features)
- [Smart Contract Integration](#smart-contract-integration)
- [API Integration](#api-integration)
- [Development](#development)
- [Build & Deployment](#build--deployment)
- [Troubleshooting](#troubleshooting)
- [Network Switching Guide](#network-switching-guide)
- [Contributing](#contributing)

## 📖 Project Overview

Nexora Frontend is a sophisticated Web3 application built with Next.js 15 that enables users to:

- **Purchase Subscription Plans**: Buy 1-year, 3-year, or 5-year plans using USDT
- **Manage Guardian Nodes**: Deploy and manage blockchain nodes for network validation
- **Build Referral Teams**: Create and monitor multi-level referral structures
- **Track Earnings**: Monitor subscription status, node rewards, and team commissions
- **Secure Authentication**: Wallet-based authentication with traditional backup options

## 🛠 Tech Stack

### Frontend Framework
- **Next.js 15.4.4** - React framework with App Router
- **React 19.1.0** - UI library
- **TypeScript 5** - Type safety

### Styling & UI
- **Tailwind CSS 4** - Utility-first CSS framework
- **Poppins Font** - Custom Google Font integration
- **Lucide React** - Icon library
- **React Icons** - Additional icon sets

### Blockchain Integration
- **wagmi 2.16.1** - React hooks for Ethereum
- **viem 2.33.2** - TypeScript interface for Ethereum
- **ethers 6.15.0** - Ethereum library
- **RainbowKit 2.2.8** - Wallet connection UI

### State Management
- **Redux Toolkit 2.8.2** - Predictable state container
- **React Redux 9.2.0** - React bindings for Redux

### Data Fetching
- **TanStack Query 5.84.1** - Powerful data synchronization
- **Axios 1.11.0** - HTTP client

### Additional Libraries
- **Socket.io Client 4.8.1** - Real-time communication
- **React Organizational Chart 2.2.1** - Team structure visualization
- **React Flags Select 2.5.0** - Country selection

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** (version 18 or higher)
- **npm** or **yarn** package manager
- **Git** for version control
- **Web3 Wallet** (MetaMask, Trust Wallet, etc.)
- **Basic knowledge** of React, TypeScript, and blockchain concepts

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Nexora-fe
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## ⚙️ Environment Configuration

### Required Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Node Environment
NODE_ENV=development

# API Configuration
NEXT_PUBLIC_API_BASE_URL_LIVE=https://nexora-be.onrender.com/api
NEXT_PUBLIC_API_BASE_URL_TESTING=https://nexora-nt6g.onrender.com/api
NEXT_PUBLIC_ENVIRONMENT=testing  # or 'live'

# WebSocket Configuration
NEXT_PUBLIC_SOCKET_URL=https://nexora-nt6g.onrender.com

# Blockchain Configuration - LIVE (BSC Mainnet)
NEXT_PUBLIC_CHAIN_ID_LIVE=56
NEXT_PUBLIC_RPC_URL_LIVE=https://bsc-dataseed1.binance.org/
NEXT_PUBLIC_EXPLORER_URL_LIVE=https://bscscan.com
NEXT_PUBLIC_USDT_ADDRESS_LIVE=0x55d398326f99059ff775485246999027b3197955
NEXT_PUBLIC_BACKOFFICE_ADDRESS_LIVE=0x524aD3790532CbD40876067eDd92f18Da06885d8
NEXT_PUBLIC_PURCHASE_NFT_ADDRESS_LIVE=0xBD1ed107e8eD33c19bDE2340C2Ca7CBbcE1c2492

# Blockchain Configuration - TESTING (BSC Testnet)
NEXT_PUBLIC_CHAIN_ID_TESTING=97
NEXT_PUBLIC_RPC_URL_TESTING=https://data-seed-prebsc-1-s1.binance.org:8545/
NEXT_PUBLIC_EXPLORER_URL_TESTING=https://testnet.bscscan.com
NEXT_PUBLIC_USDT_ADDRESS_TESTING=0xd0584e6f7101e5FB5C13132C42Fa7dFf9e0c0f91
NEXT_PUBLIC_BACKOFFICE_ADDRESS_TESTING=0x56B932101FEf9c058E05eDEeeC2BeF0d03b2E4eD

# NFT Contract Addresses (Testing)
NEXT_PUBLIC_ADVANCED_NFT_TESTING=0x019444270a7B2A517b46EE85e8Ef6685C1B660F2
NEXT_PUBLIC_BASIC_NFT_TESTING=0xC4B6381197b040fD5ae4a85d6A599a54Cb382884
NEXT_PUBLIC_CREATOR_NFT_TESTING=0x8fDB13A6238A214b7722111FDE3629eC4F3B6C06
NEXT_PUBLIC_ELITE_NFT_TESTING=0xE0c439CdD18D1dEA3E37F9d9c19FF29BaCCf9324
NEXT_PUBLIC_GENESIS_NFT_TESTING=0x353D40c98949D249b3c01f273fF467522672Ee33
NEXT_PUBLIC_NIRVANA_NFT_TESTING=0x74F747e008A0B34cdd99da2da8f76cE96574aC08
NEXT_PUBLIC_PRO_NFT_TESTING=0xaE7D102800f2EA6aa87d441212A91ED3968174D5
NEXT_PUBLIC_ROYAL_NFT_TESTING=0x1Faf1cAc534C56820537aF2d201B80D8ab74996F
NEXT_PUBLIC_STANDARD_NFT_TESTING=0xD288eaCbB04480551BF80855845D337bf79b1bFb
NEXT_PUBLIC_ULTRA_NFT_TESTING=0xAd2f389d24a1Cda177c314d2EE536f9BDd102CDB

# Base Network Support (Optional)
NEXT_PUBLIC_CHAIN_ID_BASE_TESTING=84532
NEXT_PUBLIC_USDT_ADDRESS_BASE_TESTING=0x9efEf74C7f682F58f0d3CEDc59F89D0e7d890831
NEXT_PUBLIC_NODE_DEPOSIT_ADDRESS_TESTING=0x8068D9e387903224b941c26ea3b11C43bE0e71A2

# Base Mainnet (Production Ready)
NEXT_PUBLIC_CHAIN_ID_BASE_LIVE=8453
NEXT_PUBLIC_USDT_ADDRESS_BASE_LIVE=0x54b659832f59c24ceC0E4A2Cd193377F1BCEfc3c
NEXT_PUBLIC_NODE_DEPOSIT_ADDRESS_LIVE=0xd5f539a20443b8ce1ec787466d7235a1c6df8c69

# External Services
GEETEST_ID=your_geetest_id
GEETEST_KEY=your_geetest_key
```

### Environment Toggle System

The application supports two environments:
- **`live`** - Production environment using BSC Mainnet
- **`testing`** - Development environment using BSC Testnet

Switch environments by changing `NEXT_PUBLIC_ENVIRONMENT` in your `.env` file.

## 📁 Project Structure

```
Nexora-fe/
├── public/                     # Static assets
│   ├── images/                # Application images
│   │   ├── shield/           # Shield-related images
│   │   └── ...               # Other image assets
│   └── *.svg                 # SVG icons
├── src/
│   ├── app/                   # Next.js App Router pages
│   │   ├── accounting/       # Accounting page
│   │   ├── dashboard/        # User dashboard
│   │   ├── dexnet/          # DexNet page
│   │   ├── home/            # Home page
│   │   ├── node/            # Node management
│   │   │   └── [orderId]/   # Dynamic node order page
│   │   ├── orders/          # Order management
│   │   ├── plan/            # Subscription plans
│   │   ├── profile/         # User profile
│   │   ├── shield/          # Guardian node management
│   │   ├── signin/          # Authentication
│   │   ├── signup/          # User registration
│   │   ├── team/            # Team & referrals
│   │   ├── setting/         # User settings
│   │   ├── termsconditions/ # Terms & conditions
│   │   ├── foregt-password/ # Password recovery
│   │   ├── reset-password/  # Password reset
│   │   └── manual-placement/# Manual user placement
│   ├── components/           # Reusable React components
│   │   ├── common/          # Shared components
│   │   ├── providers/       # Context providers
│   │   ├── settings/        # Settings components
│   │   ├── Shield/          # Guardian node components
│   │   └── Team/            # Team management components
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utility libraries
│   ├── services/            # External service integrations
│   ├── store/               # Redux store configuration
│   ├── utils/               # Helper functions
│   ├── abis/                # Smart contract ABIs (Mainnet)
│   ├── test-abis/           # Smart contract ABIs (Testnet)
│   ├── config/              # Application configuration
│   └── features/            # Feature-specific code
├── .env                     # Environment variables
├── .env.example            # Environment template
├── next.config.ts          # Next.js configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies and scripts
└── README.md               # This file
```

## ✨ Features

### 🔐 Authentication System
- **Wallet Authentication**: Connect using MetaMask, Trust Wallet, etc.
- **Traditional Login**: Email/username with password backup
- **Password Recovery**: Secure reset mechanism
- **Profile Management**: Update user information and preferences

### 💳 Subscription Management
- **Three Plan Tiers**:
  - 1 Year Plan: 49 USDT
  - 3 Year Plan: 99 USDT
  - 5 Year Plan: 149 USDT
- **USDT Payment**: Secure blockchain-based payments
- **Auto-renewal**: Optional subscription renewal
- **Payment History**: Track all transactions

### 🛡️ Guardian Node System
- **Node Deployment**: Deploy various types of guardian nodes
- **Node Types**: Basic, Standard, Advanced, Pro, Elite, Creator, Genesis, Royal, Ultra, Nirvana
- **Node Monitoring**: Real-time status and performance tracking
- **Reward Calculation**: Automatic reward distribution

### 👥 Referral & Team System
- **Multi-level Referrals**: Build and manage referral networks
- **Team Visualization**: Interactive organizational chart
- **Commission Tracking**: Real-time earnings from referrals
- **Placement Management**: Manual and automatic team placement

### 📊 Dashboard & Analytics
- **Comprehensive Dashboard**: Overview of all activities
- **Real-time Notifications**: WebSocket-based updates
- **Performance Metrics**: Detailed analytics and reports
- **Order Management**: Track and manage all orders

## 🔗 Smart Contract Integration

### Supported Networks

| Network | Chain ID | Status | Usage |
|---------|----------|--------|--------|
| BSC Mainnet | 56 | Production | Live transactions |
| BSC Testnet | 97 | Development | Testing |
| Base Sepolia | 84532 | Testing | Future support |
| Base Mainnet | 8453 | Planned | Future deployment |

### Contract Addresses

#### BSC Mainnet (Live)
```
USDT: 0x55d398326f99059ff775485246999027b3197955
BackOffice Subscription: 0x524aD3790532CbD40876067eDd92f18Da06885d8
Purchase NFT: 0xBD1ed107e8eD33c19bDE2340C2Ca7CBbcE1c2492
```

#### BSC Testnet (Testing)
```
USDT: 0xd0584e6f7101e5FB5C13132C42Fa7dFf9e0c0f91
BackOffice Subscription: 0x56B932101FEf9c058E05eDEeeC2BeF0d03b2E4eD
```

### Smart Contract Functions

1. **USDT Operations**
   - Balance checking
   - Allowance approval
   - Transfer execution

2. **Subscription Management**
   - Plan purchase
   - Status verification
   - Renewal handling

3. **NFT Operations**
   - Node NFT minting
   - Ownership verification
   - Transfer management

## 🌐 API Integration

### Backend Services

The application integrates with two backend environments:

- **Live**: `https://nexora-be.onrender.com/api`
- **Testing**: `https://nexora-nt6g.onrender.com/api`

### API Endpoints

#### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `GET /auth/profile` - Get user profile
- `POST /auth/verify-sponsor-id` - Verify sponsor
- `GET /auth/check-username` - Check username availability
- `POST /auth/send-reset-link` - Send password reset
- `POST /auth/reset-password` - Reset password

#### Referrals
- `GET /referrals/stats` - Get referral statistics
- `GET /referrals/validate-referrer/:id` - Validate referrer

#### Orders
- `POST /orders/create` - Create new order
- `GET /orders/my-orders` - Get user orders
- `POST /orders/:id/cancel` - Cancel order

#### Subscriptions
- `GET /subscriptions/status` - Get subscription status
- `GET /subscriptions/wallet` - Get wallet information

#### Notifications
- `GET /notifications` - Get user notifications
- `POST /notifications/:id/read` - Mark as read
- `POST /notifications/read-all` - Mark all as read

### WebSocket Integration

Real-time features powered by Socket.io:
- Live notifications
- Order status updates
- Team activity feeds
- Node status changes

## 🔧 Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint
```

### Development Workflow

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Environment Setup**
   - Set `NEXT_PUBLIC_ENVIRONMENT=testing` for development
   - Use BSC Testnet for blockchain interactions
   - Connect to testing API endpoints

3. **Code Structure**
   - Follow Next.js App Router conventions
   - Use TypeScript for type safety
   - Implement responsive design with Tailwind CSS
   - Create reusable components in `/components`
   - Use custom hooks for business logic in `/hooks`

4. **Testing**
   - Test wallet connections on BSC Testnet
   - Verify USDT transactions with test tokens
   - Validate subscription flows
   - Check responsive design on various devices

### Code Style Guidelines

- Use **TypeScript** for all components and utilities
- Follow **ESLint** configuration for code consistency
- Use **Tailwind CSS** for styling
- Implement **responsive design** patterns
- Create **reusable components**
- Use **custom hooks** for complex logic
- Follow **Next.js** best practices

## 🚀 Build & Deployment

### Production Build

1. **Set Production Environment**
   ```bash
   NEXT_PUBLIC_ENVIRONMENT=live
   ```

2. **Build Application**
   ```bash
   npm run build
   ```

3. **Start Production Server**
   ```bash
   npm run start
   ```

### Deployment Options

#### Vercel (Recommended)
1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

#### Traditional Hosting
1. Build the application: `npm run build`
2. Upload `.next` folder and dependencies
3. Start with: `npm run start`

#### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Configuration for Production

1. **Set all required environment variables**
2. **Use production API endpoints**
3. **Configure mainnet contract addresses**
4. **Enable production optimizations**
5. **Set up monitoring and error tracking**

## 🐛 Troubleshooting

### Common Issues

#### Wallet Connection Issues
**Problem**: Wallet won't connect or shows wrong network
**Solution**:
1. Check if MetaMask is installed and unlocked
2. Verify network configuration matches environment
3. Clear browser cache and reload
4. Switch to correct network in wallet

#### USDT Transaction Failures
**Problem**: USDT approval or transfer fails
**Solution**:
1. Ensure sufficient USDT balance
2. Check USDT allowance for contract
3. Verify correct network (BSC Mainnet/Testnet)
4. Increase gas limit if needed

#### API Connection Errors
**Problem**: API requests fail or timeout
**Solution**:
1. Check internet connection
2. Verify API endpoint URLs in environment
3. Check CORS configuration
4. Monitor API status

#### Build/Runtime Errors
**Problem**: Application fails to build or run
**Solution**:
1. Clear `.next` folder: `rm -rf .next`
2. Delete node_modules: `rm -rf node_modules`
3. Reinstall dependencies: `npm install`
4. Check Node.js version (18+)

### Error Codes

| Code | Description | Solution |
|------|-------------|----------|
| `NETWORK_MISMATCH` | Wrong blockchain network | Switch to correct network |
| `INSUFFICIENT_BALANCE` | Not enough USDT | Top up USDT balance |
| `ALLOWANCE_TOO_LOW` | USDT not approved | Increase allowance |
| `CONTRACT_NOT_FOUND` | Smart contract issue | Verify contract addresses |
| `API_TIMEOUT` | Backend unreachable | Check API status |

### Debug Mode

Enable debug mode for detailed logging:
```env
NODE_ENV=development
```

## 🔄 Network Switching Guide

### Switch from Mainnet to Testnet

1. **Update Environment Variables**
   ```env
   NEXT_PUBLIC_ENVIRONMENT=testing
   ```

2. **Verify Contract Addresses**
   - Check testnet addresses in `.env`
   - Ensure ABIs match deployed contracts

3. **Wallet Configuration**
   - Add BSC Testnet to wallet
   - Get testnet BNB from faucet
   - Obtain testnet USDT tokens

### Switch from Testnet to Mainnet

1. **Update Environment Variables**
   ```env
   NEXT_PUBLIC_ENVIRONMENT=live
   ```

2. **Verify Production Setup**
   - Check mainnet contract addresses
   - Verify API endpoints
   - Test wallet connection

3. **Security Checklist**
   - [ ] All contract addresses verified
   - [ ] API endpoints secured
   - [ ] Environment variables protected
   - [ ] Error handling implemented

### Multi-Network Support

The application supports dynamic network switching:

```typescript
// Get current network configuration
const config = getCurrentNetworkConfig();

// Switch networks programmatically
await switchNetwork(targetChainId);
```

## 🤝 Contributing

### Development Setup

1. **Fork the repository**
2. **Create feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
4. **Test thoroughly**
5. **Submit pull request**

### Contribution Guidelines

- Follow existing code style and patterns
- Add TypeScript types for new components
- Include comprehensive documentation
- Test on both mainnet and testnet
- Ensure responsive design
- Add error handling for edge cases

### Code Review Process

1. **Automated Checks**
   - ESLint validation
   - TypeScript compilation
   - Build verification

2. **Manual Review**
   - Code quality assessment
   - Security review
   - Performance evaluation
   - UI/UX validation

## 📄 License

This project is proprietary software. All rights reserved.

## 🆘 Support

For technical support and questions:

- **Documentation**: Check this README and inline code comments
- **Issues**: Create GitHub issues for bugs and feature requests
- **Development**: Contact the development team for architecture questions

## 📊 Package Information Summary

| Package | Version | Purpose |
|---------|---------|---------|
| Next.js | 15.4.4 | React framework |
| React | 19.1.0 | UI library |
| TypeScript | ^5 | Type safety |
| Tailwind CSS | ^4 | Styling |
| wagmi | 2.16.1 | Ethereum React hooks |
| ethers | 6.15.0 | Ethereum library |
| Redux Toolkit | 2.8.2 | State management |
| TanStack Query | 5.84.1 | Data fetching |
| Socket.io Client | 4.8.1 | Real-time communication |

## 🚀 Quick Start Checklist

- [ ] Node.js 18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] Environment variables configured
- [ ] Web3 wallet available
- [ ] Network connectivity verified
- [ ] Development server running (`npm run dev`)
- [ ] Wallet connected to correct network
- [ ] Test USDT balance available (for testnet)

---

**Last Updated**: [Current Date]  
**Version**: 1.0.0  
**Maintainer**: Nexora Development Team

For the latest updates and documentation, please refer to the project repository and official documentation.