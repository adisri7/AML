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
            console.log('Starting blockchain service initialization...');
            
            if (!process.env.WEB3_PROVIDER_URL) {
                console.error('WEB3_PROVIDER_URL is not set');
                throw new Error('WEB3_PROVIDER_URL is not set in environment variables');
            }
            if (!process.env.CONTRACT_ADDRESS) {
                console.error('CONTRACT_ADDRESS is not set');
                throw new Error('CONTRACT_ADDRESS is not set in environment variables');
            }
            if (!process.env.BLOCKCHAIN_PRIVATE_KEY) {
                console.error('BLOCKCHAIN_PRIVATE_KEY is not set');
                throw new Error('BLOCKCHAIN_PRIVATE_KEY is not set in environment variables');
            }

            console.log('Initializing Web3 with provider:', process.env.WEB3_PROVIDER_URL);
            this.web3 = new Web3(new Web3.providers.HttpProvider(process.env.WEB3_PROVIDER_URL));
            
            // Check if node is synced
            console.log('Checking if blockchain node is synced...');
            const isSyncing = await this.web3.eth.isSyncing();
            if (isSyncing) {
                console.warn('Warning: Blockchain node is still syncing. Some operations may fail.');
            } else {
                console.log('Blockchain node is fully synced');
            }
            
            this.networkId = await this.web3.eth.net.getId();
            console.log(`Connected to network ID: ${this.networkId}`);
            
            // Initialize contract
            const contractAddress = process.env.CONTRACT_ADDRESS;
            console.log('Initializing contract at address:', contractAddress);
            this.amlContract = new this.web3.eth.Contract(contractABI, contractAddress);
            
            // Verify contract is deployed
            console.log('Verifying contract deployment...');
            const code = await this.web3.eth.getCode(contractAddress);
            if (code === '0x') {
                console.error('No contract deployed at address:', contractAddress);
                throw new Error(`No contract deployed at address ${contractAddress}`);
            }
            console.log('Contract is deployed');
            
            // Initialize account with private key
            console.log('Initializing blockchain account...');
            const privateKey = process.env.BLOCKCHAIN_PRIVATE_KEY;
            const formattedKey = privateKey.startsWith('0x') ? privateKey : `0x${privateKey}`;
            if (!/^0x[0-9a-fA-F]{64}$/.test(formattedKey)) {
                console.error('Invalid private key format');
                throw new Error('Invalid private key format. Must be 64 hexadecimal characters with optional 0x prefix');
            }
            
            this.account = this.web3.eth.accounts.privateKeyToAccount(formattedKey);
            this.web3.eth.accounts.wallet.add(this.account);
            console.log('Account initialized:', this.account.address);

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
            console.error('Error details:', {
                message: err.message,
                code: err.code,
                stack: err.stack
            });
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

    async checkContractConnection() {
        try {
            console.log('Checking contract connection...');
            console.log('Contract address:', this.amlContract.options.address);
            
            // Check if we can get the contract code
            const code = await this.web3.eth.getCode(this.amlContract.options.address);
            console.log('Contract code length:', code.length);
            
            if (code === '0x' || code.length <= 2) {
                throw new Error('No contract deployed at this address');
            }
            
            // Try to get the owner address
            const owner = await this.amlContract.methods.owner().call();
            console.log('Contract owner:', owner);
            
            // Check if our account is admin
            const isAdmin = await this.amlContract.methods.isAdmin(this.account.address).call();
            console.log('Is account admin:', isAdmin);
            
            return {
                connected: true,
                owner,
                isAdmin,
                address: this.amlContract.options.address
            };
        } catch (error) {
            console.error('Contract connection check failed:', error);
            return {
                connected: false,
                error: error.message
            };
        }
    }

    async verifyTransactionIntegrity(transactionid) {
        try {
            if (!this.amlContract) {
                console.error('Blockchain service not initialized');
                throw new Error('Blockchain service not initialized');
            }

            // First check contract connection
            const contractStatus = await this.checkContractConnection();
            if (!contractStatus.connected) {
                return {
                    verified: false,
                    reason: 'Blockchain contract not accessible',
                    details: contractStatus.error,
                    transactionId: transactionid
                };
            }

            console.log('Starting transaction verification for ID:', transactionid);
            console.log('Contract address:', this.amlContract.options.address);
            console.log('Web3 provider:', this.web3.currentProvider.host);

            const transaction = await Transaction.findById(transactionid);
            console.log('MongoDB transaction:', transaction ? 'Found' : 'Not found');
            
            if (!transaction) {
                console.log('Transaction not found in database');
                return { 
                    verified: false, 
                    reason: 'Transaction not found in database',
                    transactionId: transactionid
                };
            }

            console.log('Transaction blockchain hash:', transaction.blockchainHash);
            if (!transaction.blockchainHash) {
                console.log('No blockchain hash found for transaction');
                return { 
                    verified: false, 
                    reason: 'Transaction not recorded on blockchain',
                    transactionId: transactionid,
                    details: 'No blockchain hash found for this transaction'
                };
            }
            
            try {
                console.log('Checking transaction existence in blockchain...');
                const transactionExists = await this.amlContract.methods.transactions(transaction._id.toString()).call();
                console.log('Transaction exists check result:', transactionExists);

                if (!transactionExists || !transactionExists.exists) {
                    console.log('Transaction not found in blockchain contract');
                    return {
                        verified: false,
                        reason: 'Transaction not found on blockchain',
                        transactionId: transactionid,
                        details: 'Transaction was not found in the blockchain contract'
                    };
                }

                console.log('Getting full transaction details from blockchain...');
                const blockchainData = await this.amlContract.methods.getTransaction(transaction._id.toString()).call();
                console.log('Blockchain data:', blockchainData);
                
                console.log('Comparing transaction data:');
                console.log('Sender ID - MongoDB:', transaction.senderId.toString());
                console.log('Sender ID - Blockchain:', blockchainData.senderId);
                console.log('Receiver ID - MongoDB:', transaction.receiverId.toString());
                console.log('Receiver ID - Blockchain:', blockchainData.receiverId);
                console.log('Amount - MongoDB:', transaction.amount.toString());
                console.log('Amount - Blockchain:', this.web3.utils.fromWei(blockchainData.amount, 'ether'));
                console.log('Timestamp - MongoDB:', Math.floor(new Date(transaction.timestamp).getTime() / 1000));
                console.log('Timestamp - Blockchain:', parseInt(blockchainData.timestamp));

                const verified = (
                    blockchainData.senderId === transaction.senderId.toString() &&
                    blockchainData.receiverId === transaction.receiverId.toString() &&
                    this.web3.utils.fromWei(blockchainData.amount, 'ether') === transaction.amount.toString() &&
                    parseInt(blockchainData.timestamp) === Math.floor(new Date(transaction.timestamp).getTime() / 1000)
                );
                
                console.log('Verification result:', verified);
                
                return {
                    verified,
                    transactionId: transactionid,
                    blockchainData,
                    mongoData: {
                        senderId: transaction.senderId.toString(),
                        receiverId: transaction.receiverId.toString(),
                        amount: transaction.amount.toString(),
                        timestamp: Math.floor(new Date(transaction.timestamp).getTime() / 1000)
                    }
                };
            } catch (blockchainError) {
                console.error('Blockchain verification error:', blockchainError);
                console.error('Error details:', {
                    message: blockchainError.message,
                    code: blockchainError.code,
                    stack: blockchainError.stack
                });
                return {
                    verified: false,
                    reason: 'Failed to verify transaction on blockchain',
                    transactionId: transactionid,
                    error: blockchainError.message,
                    details: {
                        blockchainHash: transaction.blockchainHash,
                        contractAddress: this.amlContract.options.address,
                        errorCode: blockchainError.code
                    }
                };
            }
        } catch (err) {
            console.error('Error verifying transaction integrity:', err);
            console.error('Error details:', {
                message: err.message,
                code: err.code,
                stack: err.stack
            });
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