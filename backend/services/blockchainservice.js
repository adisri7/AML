import Web3 from 'web3'
import { Transaction } from '../models/transactions.js'
import {contractABI} from './amlcontractabi.js'
class blockchainService{
    constuctor(){
        this.web3-null;
        this.amlContract-null;
        this.networkId=null;
    }
    async initializeBlockchain(){
        try{
        this.web3=new Web3(new Web3.providers.HttpProvider(process.env.WEB3_PROVIDER_URL));
        this.networkId=await this.web3.eth.net.getId();
        const contractAddress = process.env.CONTRACT_ADDRESS;
        this.amlContract=new this.web3.eth.Contract(contractABI,contractAddress)
        console.log(this.amlContract);
        console.log('Blockchain service initialized');
        return true;
        }catch(err){
            console.error('Error initializing blockchain service:', err);
            return false;
        }
    
    }
    async recordTransaction(transaction){
        try{
            const accounts=this.web3.eth.accounts.privateKeyToAccount(process.env.BLOCKCHAIN_PRIVATE_KEY);
            this.web3.eth.accounts.wallet.add(accounts);
            const txData = {
                transactionId: transaction._id.toString(),
                senderId: transaction.senderId.toString(),
                receiverId: transaction.receiverId.toString(),
                amount: this.web3.utils.toWei(transaction.amount.toString(), 'ether'),
                timestamp: Math.floor(new Date(transaction.timestamp).getTime() / 1000),
                riskScore: Math.floor(transaction.riskScore * 100) // Convert to integer (0-100)
              };
              const result = await this.amlContract.methods.recordTransaction(
                txData.transactionId,
                txData.senderId,
                txData.receiverId,
                txData.amount,
                txData.timestamp,
                txData.riskScore
              ).send({
                from: accounts.address,
                gas: 500000
              });
              await Transaction.findByIdAndUpdate(transaction._id,
                { blockchainHash: result.transactionHash })
                return result.transactionHash;

        }catch(err){
            console.error('Blockchain recording failed:', err);
            throw err;

        }
    }
    async verifyTransactionIntegrity(transactionId){
        try{
            const transaction = await Transaction.findById(transactionId);
      if (!transaction || !transaction.blockchainHash) {
        return { verified: false, reason: 'Transaction not found or not recorded on blockchain' };
      }
       // Get transaction data from blockchain
       const blockchainData = await this.amlContract.methods.getTransaction(transaction._id.toString()).call();
       const verified = (
        blockchainData.senderId === transaction.senderId.toString() &&
        blockchainData.receiverId === transaction.receiverId.toString() &&
        this.web3.utils.fromWei(blockchainData.amount, 'ether') === transaction.amount.toString() &&
        parseInt(blockchainData.timestamp) === Math.floor(new Date(transaction.timestamp).getTime() / 1000)
      );
      console.log(verified);
      return {
        verified,
        blockchainData,
        mongoData:{
            senderId: transaction.senderId.toString(),
            receiverId: transaction.receiverId.toString(),
            amount: transaction.amount.toString(),
            timestamp: Math.floor(new Date(transaction.timestamp).getTime() / 1000)// Convert to integer (0-100)
        }
      }

        }catch(err){
            console.error('Error verifying transaction integrity:', err);
            throw err;
        }
    }
    async registerKYC(userId,  kycHash) {
        try {
            const account = this.web3.eth.accounts.privateKeyToAccount(process.env.BLOCKCHAIN_PRIVATE_KEY);
            this.web3.eth.accounts.wallet.add(account);
            
            const result = await this.amlContract.methods.registerKYC(
              userId,
              kycHash
            ).send({
              from: account.address,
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
        
        // Call the smart contract's isKYCVerified method
        const isVerified = await this.amlContract.methods.isKYCVerified(userId).call();
        return isVerified;
      } catch (error) {
        console.error('Error checking KYC verification status on blockchain:', error);
        return false;
      }
    }
    async verifyKYC(userId) {
      try {
        if (!this.amlContract) {
          throw new Error('Blockchain not initialized');
        }
        
        const account = this.web3.eth.accounts.privateKeyToAccount(process.env.BLOCKCHAIN_PRIVATE_KEY);
        this.web3.eth.accounts.wallet.add(account);
        
        // Call the smart contract's verifyKYC method
        const result = await this.amlContract.methods.verifyKYC(userId).send({
          from: account.address,
          gas: 300000
        });
        
        return result.transactionHash;
      } catch (error) {
        console.error('Error verifying KYC on blockchain:', error);
        throw error;
      }
    }

}
export const blockchainservice = new blockchainService();