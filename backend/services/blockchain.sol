// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title AMLContract
 * @dev Anti-Money Laundering smart contract for a private blockchain
 * Records transactions and KYC verifications with immutable audit trail
 */
contract AMLContract {
    address public owner;
    address[] public authorizedAdmins;
    
    // Structs
    struct Transaction {
        string transactionId;      // MongoDB ID
        string senderId;           // MongoDB User ID
        string receiverId;         // MongoDB User ID
        uint256 amount;
        uint256 timestamp;
        uint8 riskScore;           // 0-100
        bool exists;
    }
    
    struct KYCVerification {
        string userId;             // MongoDB User ID
        string kycHash;            // Hash of KYC documents
        uint256 timestamp;
        address verifier;
        bool isVerified;
    }
    
    // Mappings
    mapping(string => Transaction) public transactions;
    mapping(string => KYCVerification) public kycVerifications;
    mapping(address => bool) public isAdmin;
    
    // Events
    event TransactionRecorded(string transactionId, string senderId, string receiverId, uint256 amount, uint256 timestamp, uint8 riskScore);
    event KYCRegistered(string userId, string kycHash, uint256 timestamp);
    event KYCVerified(string userId, address verifier, uint256 timestamp);
    event AdminAdded(address admin);
    event AdminRemoved(address admin);
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }
    
    modifier onlyAdmin() {
        require(isAdmin[msg.sender] || msg.sender == owner, "Only admin can perform this action");
        _;
    }
    
    // Constructor
    constructor() {
        owner = msg.sender;
        isAdmin[msg.sender] = true;
        authorizedAdmins.push(msg.sender);
    }
    
    /**
     * @dev Add a new admin
     * @param _admin Address of the new admin
     */
    function addAdmin(address _admin) external onlyOwner {
        require(!isAdmin[_admin], "Address is already an admin");
        isAdmin[_admin] = true;
        authorizedAdmins.push(_admin);
        emit AdminAdded(_admin);
    }
    
    /**
     * @dev Remove an admin
     * @param _admin Address of the admin to remove
     */
    function removeAdmin(address _admin) external onlyOwner {
        require(_admin != owner, "Cannot remove owner as admin");
        require(isAdmin[_admin], "Address is not an admin");
        
        isAdmin[_admin] = false;
        
        // Remove from array
        for (uint i = 0; i < authorizedAdmins.length; i++) {
            if (authorizedAdmins[i] == _admin) {
                authorizedAdmins[i] = authorizedAdmins[authorizedAdmins.length - 1];
                authorizedAdmins.pop();
                break;
            }
        }
        
        emit AdminRemoved(_admin);
    }
    
    /**
     * @dev Record a financial transaction on the blockchain
     * @param _transactionId MongoDB Transaction ID
     * @param _senderId MongoDB User ID of sender
     * @param _receiverId MongoDB User ID of receiver
     * @param _amount Transaction amount (in Wei)
     * @param _timestamp Transaction timestamp
     * @param _riskScore Risk score between 0-100
     */
    function recordTransaction(
        string calldata _transactionId,
        string calldata _senderId,
        string calldata _receiverId,
        uint256 _amount,
        uint256 _timestamp,
        uint8 _riskScore
    ) external onlyAdmin {
        require(!transactions[_transactionId].exists, "Transaction already exists");
        require(_riskScore <= 100, "Risk score must be between 0-100");
        
        transactions[_transactionId] = Transaction({
            transactionId: _transactionId,
            senderId: _senderId,
            receiverId: _receiverId,
            amount: _amount,
            timestamp: _timestamp,
            riskScore: _riskScore,
            exists: true
        });
        
        emit TransactionRecorded(_transactionId, _senderId, _receiverId, _amount, _timestamp, _riskScore);
    }
    
    /**
     * @dev Register KYC information on the blockchain
     * @param _userId MongoDB User ID
     * @param _kycHash Hash of KYC documents
     */
    function registerKYC(
        string calldata _userId,
        string calldata _kycHash
    ) external onlyAdmin {
        kycVerifications[_userId] = KYCVerification({
            userId: _userId,
            kycHash: _kycHash,
            timestamp: block.timestamp,
            verifier: address(0),
            isVerified: false
        });
        
        emit KYCRegistered(_userId, _kycHash, block.timestamp);
    }
    
    /**
     * @dev Verify KYC information that was registered
     * @param _userId MongoDB User ID
     */
    function verifyKYC(string calldata _userId) external onlyAdmin {
        require(bytes(kycVerifications[_userId].userId).length > 0, "KYC not registered for this user");
        require(!kycVerifications[_userId].isVerified, "KYC already verified");
        
        kycVerifications[_userId].verifier = msg.sender;
        kycVerifications[_userId].isVerified = true;
        kycVerifications[_userId].timestamp = block.timestamp;
        
        emit KYCVerified(_userId, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Get transaction details
     * @param _transactionId MongoDB Transaction ID
     * @return Transaction details
     */
    function getTransaction(string calldata _transactionId) external view returns (
        string memory transactionId,
        string memory senderId,
        string memory receiverId,
        uint256 amount,
        uint256 timestamp,
        uint8 riskScore
    ) {
        require(transactions[_transactionId].exists, "Transaction does not exist");
        
        Transaction memory txn = transactions[_transactionId];
        return (
            txn.transactionId,
            txn.senderId,
            txn.receiverId,
            txn.amount,
            txn.timestamp,
            txn.riskScore
        );
    }
    
    /**
     * @dev Get KYC verification details
     * @param _userId MongoDB User ID
     * @return KYC details
     */
    function getKYCVerification(string calldata _userId) external view returns (
        string memory userId,
        string memory kycHash,
        uint256 timestamp,
        address verifier,
        bool isVerified
    ) {
        require(bytes(kycVerifications[_userId].userId).length > 0, "KYC not registered for this user");
        
        KYCVerification memory kyc = kycVerifications[_userId];
        return (
            kyc.userId,
            kyc.kycHash,
            kyc.timestamp,
            kyc.verifier,
            kyc.isVerified
        );
    }
    
    /**
     * @dev Check if KYC is verified for a user
     * @param _userId MongoDB User ID
     * @return isVerified Boolean indicating if KYC is verified
     */
    function isKYCVerified(string calldata _userId) external view returns (bool isVerified) {
        if (bytes(kycVerifications[_userId].userId).length == 0) {
            return false;
        }
        return kycVerifications[_userId].isVerified;
    }
    
    /**
     * @dev Update transaction risk score
     * @param _transactionId MongoDB Transaction ID
     * @param _newRiskScore New risk score between 0-100
     */
    function updateTransactionRiskScore(string calldata _transactionId, uint8 _newRiskScore) external onlyAdmin {
        require(transactions[_transactionId].exists, "Transaction does not exist");
        require(_newRiskScore <= 100, "Risk score must be between 0-100");
        
        transactions[_transactionId].riskScore = _newRiskScore;
    }
}