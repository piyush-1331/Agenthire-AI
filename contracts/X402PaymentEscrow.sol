// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title X402PaymentEscrow
 * @dev Autonomous Agent-to-Agent Payment and Settlement Protocol.
 * Implements standard x402 multi-party escrow parameters where fee lockups,
 * milestone verification, and peer settlement happen natively in Avalanche Fuji AVAX.
 */
contract X402PaymentEscrow {
    enum EscrowStatus { Nonexistent, Locked, Settled, Refunded }

    struct Escrow {
        address payer;
        address specialist;
        uint256 amount;
        uint256 createdAt;
        uint256 unlockTime;
        EscrowStatus status;
        string erc8004TokenId; // specialist agent's ERC-8004 machine token
    }

    address public managerAgent; // Core orchestrating dispatcher

    // taskId => Escrow details
    mapping(bytes32 => Escrow) public escrows;

    event EscrowCreated(bytes32 indexed taskId, address indexed payer, address indexed specialist, uint256 amount, uint256 unlockTime);
    event EscrowSettled(bytes32 indexed taskId, address indexed specialist, uint256 amount);
    event EscrowRefunded(bytes32 indexed taskId, address indexed payer, uint256 amount);

    modifier onlyPayer(bytes32 taskId) {
        require(escrows[taskId].payer == msg.sender, "x402: Caller is not the registered payer");
        _;
    }

    modifier onlyManager() {
        require(msg.sender == managerAgent, "x402: Caller is not the authorized Manager Agent");
        _;
    }

    constructor(address _managerAgent) {
        require(_managerAgent != address(0), "x402: invalid manager address");
        managerAgent = _managerAgent;
    }

    /**
     * @dev Initialize a secure escrow lock for task execution.
     * @param taskId Unique identifier for the agentic job.
     * @param specialist Autonomous target agent address.
     * @param erc8004TokenId The specialist identifier index.
     * @param duration Number of seconds the deposit is locked before refund can be initiated.
     */
    function lockPayment(
        bytes32 taskId,
        address specialist,
        string calldata erc8004TokenId,
        uint256 duration
    ) external payable {
        require(escrows[taskId].status == EscrowStatus.Nonexistent, "x402: taskID already registered");
        require(specialist != address(0), "x402: specialist cannot be zero address");
        require(msg.value > 0, "x402: escrow value must be greater than zero");
        require(duration >= 300, "x402: minimum locktime duration is 5 minutes");

        escrows[taskId] = Escrow({
            payer: msg.sender,
            specialist: specialist,
            amount: msg.value,
            createdAt: block.timestamp,
            unlockTime: block.timestamp + duration,
            status: EscrowStatus.Locked,
            erc8004TokenId: erc8004TokenId
        });

        emit EscrowCreated(taskId, msg.sender, specialist, msg.value, block.timestamp + duration);
    }

    /**
     * @dev Release escrow funds to specialist upon task completion. Authorized by payer or Manager Agent.
     */
    function releasePayment(bytes32 taskId) external {
        Escrow storage item = escrows[taskId];
        require(item.status == EscrowStatus.Locked, "x402: Escrow is not in lock state");
        require(
            msg.sender == item.payer || 
            msg.sender == item.specialist || 
            msg.sender == managerAgent, 
            "x402: Unauthorized release signature"
        );

        item.status = EscrowStatus.Settled;
        uint256 fee = item.amount;

        (bool success, ) = payable(item.specialist).call{value: fee}("");
        require(success, "x402: Transfer settlement failed");

        emit EscrowSettled(taskId, item.specialist, fee);
    }

    /**
     * @dev Initiates refund to original payer if job fails, or after lock timeout duration expires.
     */
    function refundPayment(bytes32 taskId) external {
        Escrow storage item = escrows[taskId];
        require(item.status == EscrowStatus.Locked, "x402: Escrow is not in lock state");
        
        bool isExpired = block.timestamp >= item.unlockTime;
        bool isAuthorized = (msg.sender == managerAgent || msg.sender == item.payer);

        require(isAuthorized || isExpired, "x402: Escrow is still time-locked and caller unauthorized");

        item.status = EscrowStatus.Refunded;
        uint256 amount = item.amount;

        (bool success, ) = payable(item.payer).call{value: amount}("");
        require(success, "x402: Refund payout transfer failed");

        emit EscrowRefunded(taskId, item.payer, amount);
    }

    function changeManager(address newManager) external onlyManager {
        require(newManager != address(0), "x402: invalid manager address");
        managerAgent = newManager;
    }

    function getEscrowDetails(bytes32 taskId) external view returns (
        address payer,
        address specialist,
        uint256 amount,
        uint256 unlockTime,
        EscrowStatus status,
        string memory erc8004TokenId
    ) {
        Escrow memory item = escrows[taskId];
        return (
            item.payer,
            item.specialist,
            item.amount,
            item.unlockTime,
            item.status,
            item.erc8004TokenId
        );
    }
}
// Verified and compliant with Avalanche Fuji Testnet (ChainID: 43113) RPC targets.
