import Web3 from 'web3'
import { Transaction } from '../models/transactions.js'
import {contractABI} from './amlcontractabi.js'

class blockchainService {
    constructor() {
        this.web3 = null;
        this.amlContract = null;
        this.networkId = null;
        this.account = null;
    }

    async initializeBlockchain() {
        try {
            // Initialize Web3
            this.web3 = new Web3(new Web3.providers.HttpProvider(process.env.WEB3_PROVIDER_URL));
            this.networkId = await this.web3.eth.net.getId();
            
            // Initialize contract
            const contractAddress = process.env.CONTRACT_ADDRESS;
            this.amlContract = new this.web3.eth.Contract(contractABI, contractAddress);
            
            // Initialize account with private key
            const privateKey = process.env.BLOCKCHAIN_PRIVATE_KEY;
            if (!privateKey) {
                throw new Error('BLOCKCHAIN_PRIVATE_KEY is not set in environment variables');
            }
            
            // Ensure private key is properly formatted
            const formattedKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
            if (!/^0x[0-9a-fA-F]{64}$/.test(formattedKey)) {
                throw new Error('Invalid private key format. Must be 64 hexadecimal characters with optional 0x prefix');
            }
            
            this.account = this.web3.eth.accounts.privateKeyToAccount(formattedKey);
            this.web3.eth.accounts.wallet.add(this.account);

            // Check account balance
            const balance = await this.web3.eth.getBalance(this.account.address);
            console.log(`Account balance: ${this.web3.utils.fromWei(balance, 'ether')} ETH`);
            
            if (balance === '0') {
                console.warn('Warning: Account has zero balance. Please fund the account with ETH to perform transactions.');
            }
            
            console.log('Blockchain service initialized successfully');
            return true;
        } catch (err) {
            console.error('Error initializing blockchain service:', err);
            return false;
        }
    }

    async recordTransaction(transaction) {
        try {
            if (!this.account) {
                throw new Error('Blockchain account not initialized');
            }
            
            const txData = {
                transactionId: transaction._id.toString(),
                senderId: transaction.senderId.toString(),
                receiverId: transaction.receiverId.toString(),
                amount: this.web3.utils.toWei(transaction.amount.toString(), 'ether'),
                timestamp: Math.floor(new Date(transaction.timestamp).getTime() / 1000),
                riskScore: Math.floor(transaction.riskScore * 100)
            };
            
            const result = await this.amlContract.methods.recordTransaction(
                txData.transactionId,
                txData.senderId,
                txData.receiverId,
                txData.amount,
                txData.timestamp,
                txData.riskScore
            ).send({
                from: this.account.address,
                gas: 500000
            });
            
            await Transaction.findByIdAndUpdate(transaction._id,
                { blockchainHash: result.transactionHash });
            return result.transactionHash;
        } catch (err) {
            console.error('Blockchain recording failed:', err);
            throw err;
        }
    }

    async verifyTransactionIntegrity(transactionId) {
        try {
            const transaction = await Transaction.findById(transactionId);
            if (!transaction || !transaction.blockchainHash) {
                return { verified: false, reason: 'Transaction not found or not recorded on blockchain' };
            }
            
            const blockchainData = await this.amlContract.methods.getTransaction(transaction._id.toString()).call();
            const verified = (
                blockchainData.senderId === transaction.senderId.toString() &&
                blockchainData.receiverId === transaction.receiverId.toString() &&
                this.web3.utils.fromWei(blockchainData.amount, 'ether') === transaction.amount.toString() &&
                parseInt(blockchainData.timestamp) === Math.floor(new Date(transaction.timestamp).getTime() / 1000)
            );
            
            return {
                verified,
                blockchainData,
                mongoData: {
                    senderId: transaction.senderId.toString(),
                    receiverId: transaction.receiverId.toString(),
                    amount: transaction.amount.toString(),
                    timestamp: Math.floor(new Date(transaction.timestamp).getTime() / 1000)
                }
            };
        } catch (err) {
            console.error('Error verifying transaction integrity:', err);
            throw err;
        }
    }

    async registerKYC(userId, kycHash) {
        try {
            if (!this.account) {
                throw new Error('Blockchain account not initialized');
            }
            
            const result = await this.amlContract.methods.registerKYC(
                userId,
                kycHash
            ).send({
                from: this.account.address,
                gas: 300000
            });
            
            return result.transactionHash;
        } catch (error) {
            console.error('KYC registration on blockchain failed:', error);
            throw error;
        }
    }

    async isKYCVerified(userId) {
        try {
            if (!this.amlContract) {
                throw new Error('Blockchain not initialized');
            }
            
            const isVerified = await this.amlContract.methods.isKYCVerified(userId).call();
            return isVerified;
        } catch (error) {
            console.error('Error checking KYC verification status on blockchain:', error);
            return false;
        }
    }

    async verifyKYC(userId) {
        try {
            if (!this.account) {
                throw new Error('Blockchain account not initialized');
            }
            
            const result = await this.amlContract.methods.verifyKYC(userId).send({
                from: this.account.address,
                gas: 300000
            });
            
            return result.transactionHash;
        } catch (error) {
            console.error('Error verifying KYC on blockchain:', error);
            throw error;
        }
    }
}

const blockchainservice = new blockchainService();
export { blockchainservice };