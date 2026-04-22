// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract NodeForgeRegistry is Ownable, ReentrancyGuard {
    struct NodeInfo {
        address operator;
        string gpuModel;
        uint256 vramGB;
        uint256 ramGB;
        uint256 storageTB;
        uint256 pricePerGPUHour; // in wei
        uint256 pricePerCPUHour; // in wei
        uint256 stakedCollateral; // in wei
        bool online;
        uint256 registeredAt;
        uint256 jobsCompleted;
        uint256 jobsFailed;
        uint256 reputationScore; // 0-10000 basis points (100.00%)
    }

    // --- State ---
    mapping(uint256 => NodeInfo) public nodes;
    mapping(address => uint256[]) public operatorNodes;
    uint256 public nextNodeId;
    uint256 public totalNodes;

    uint256 public constant MIN_STAKE = 0.01 ether;
    uint256 public constant MAX_REPUTATION = 10_000; // 100.00%
    uint256 public constant INITIAL_REPUTATION = 5_000; // 50.00%

    // --- Events ---
    event NodeRegistered(uint256 indexed nodeId, address indexed operator, string gpuModel);
    event PricingUpdated(uint256 indexed nodeId, uint256 pricePerGPUHour, uint256 pricePerCPUHour);
    event OnlineStatusChanged(uint256 indexed nodeId, bool online);
    event JobCompleted(uint256 indexed nodeId, bool success, uint256 newReputation);
    event Staked(uint256 indexed nodeId, uint256 amount, uint256 totalStaked);
    event Unstaked(uint256 indexed nodeId, uint256 amount, uint256 totalStaked);

    // --- Errors ---
    error NodeNotFound();
    error NotNodeOperator();
    error InsufficientStake();
    error InsufficientCollateral();
    error InvalidAmount();
    error NodeOffline();

    // --- Modifiers ---
    modifier onlyOperator(uint256 nodeId) {
        if (nodeId >= nextNodeId) revert NodeNotFound();
        if (nodes[nodeId].operator != msg.sender) revert NotNodeOperator();
        _;
    }

    constructor(address _owner) Ownable(_owner) {}

    /// @notice Register a new compute node
    /// @param gpuModel GPU model description (e.g., "NVIDIA A100 80GB")
    /// @param vramGB GPU VRAM in GB
    /// @param ramGB System RAM in GB
    /// @param storageTB Storage in TB
    /// @param pricePerGPUHour Price per GPU hour in wei
    /// @param pricePerCPUHour Price per CPU hour in wei
    function registerNode(
        string calldata gpuModel,
        uint256 vramGB,
        uint256 ramGB,
        uint256 storageTB,
        uint256 pricePerGPUHour,
        uint256 pricePerCPUHour
    ) external payable nonReentrant returns (uint256 nodeId) {
        if (msg.value < MIN_STAKE) revert InsufficientStake();

        nodeId = nextNodeId++;
        totalNodes++;

        nodes[nodeId] = NodeInfo({
            operator: msg.sender,
            gpuModel: gpuModel,
            vramGB: vramGB,
            ramGB: ramGB,
            storageTB: storageTB,
            pricePerGPUHour: pricePerGPUHour,
            pricePerCPUHour: pricePerCPUHour,
            stakedCollateral: msg.value,
            online: true,
            registeredAt: block.timestamp,
            jobsCompleted: 0,
            jobsFailed: 0,
            reputationScore: INITIAL_REPUTATION
        });

        operatorNodes[msg.sender].push(nodeId);

        emit NodeRegistered(nodeId, msg.sender, gpuModel);
    }

    /// @notice Update pricing for a node
    /// @param nodeId The node ID
    /// @param pricePerGPUHour New GPU hour price in wei
    /// @param pricePerCPUHour New CPU hour price in wei
    function updatePricing(
        uint256 nodeId,
        uint256 pricePerGPUHour,
        uint256 pricePerCPUHour
    ) external onlyOperator(nodeId) {
        nodes[nodeId].pricePerGPUHour = pricePerGPUHour;
        nodes[nodeId].pricePerCPUHour = pricePerCPUHour;

        emit PricingUpdated(nodeId, pricePerGPUHour, pricePerCPUHour);
    }

    /// @notice Set node online/offline status
    /// @param nodeId The node ID
    /// @param online Whether the node is online
    function setOnlineStatus(uint256 nodeId, bool online) external onlyOperator(nodeId) {
        nodes[nodeId].online = online;
        emit OnlineStatusChanged(nodeId, online);
    }

    /// @notice Record a completed job (called by owner/orchestrator)
    /// @param nodeId The node ID
    /// @param success Whether the job succeeded
    function completeJob(uint256 nodeId, bool success) external onlyOwner {
        if (nodeId >= nextNodeId) revert NodeNotFound();

        NodeInfo storage node = nodes[nodeId];

        if (success) {
            node.jobsCompleted++;
            // Increase reputation (max 10000)
            if (node.reputationScore < MAX_REPUTATION) {
                uint256 increase = 50; // +0.50%
                if (node.reputationScore + increase > MAX_REPUTATION) {
                    node.reputationScore = MAX_REPUTATION;
                } else {
                    node.reputationScore += increase;
                }
            }
        } else {
            node.jobsFailed++;
            // Decrease reputation
            uint256 decrease = 200; // -2.00%
            if (node.reputationScore > decrease) {
                node.reputationScore -= decrease;
            } else {
                node.reputationScore = 0;
            }
        }

        emit JobCompleted(nodeId, success, node.reputationScore);
    }

    /// @notice Add additional stake to a node
    /// @param nodeId The node ID
    function stake(uint256 nodeId) external payable onlyOperator(nodeId) nonReentrant {
        if (msg.value == 0) revert InvalidAmount();
        nodes[nodeId].stakedCollateral += msg.value;
        emit Staked(nodeId, msg.value, nodes[nodeId].stakedCollateral);
    }

    /// @notice Unstake collateral from a node
    /// @param nodeId The node ID
    /// @param amount Amount to unstake in wei
    function unstake(uint256 nodeId, uint256 amount) external onlyOperator(nodeId) nonReentrant {
        if (amount == 0) revert InvalidAmount();
        NodeInfo storage node = nodes[nodeId];
        if (node.stakedCollateral < amount) revert InsufficientCollateral();

        uint256 remaining = node.stakedCollateral - amount;
        if (remaining < MIN_STAKE && remaining != 0) revert InsufficientStake();

        node.stakedCollateral -= amount;

        // If fully unstaked, set offline
        if (node.stakedCollateral == 0) {
            node.online = false;
        }

        (bool sent, ) = payable(msg.sender).call{value: amount}("");
        require(sent, "Transfer failed");

        emit Unstaked(nodeId, amount, node.stakedCollateral);
    }

    // --- Views ---

    /// @notice Get node info
    function getNode(uint256 nodeId) external view returns (NodeInfo memory) {
        if (nodeId >= nextNodeId) revert NodeNotFound();
        return nodes[nodeId];
    }

    /// @notice Get all node IDs for an operator
    function getOperatorNodes(address operator) external view returns (uint256[] memory) {
        return operatorNodes[operator];
    }

    /// @notice Get total number of online nodes
    function getOnlineNodeCount() external view returns (uint256 count) {
        for (uint256 i = 0; i < nextNodeId; i++) {
            if (nodes[i].online) count++;
        }
    }

    /// @notice Get nodes by page (for frontend pagination)
    function getNodesPaginated(uint256 offset, uint256 limit)
        external
        view
        returns (NodeInfo[] memory result, uint256 total)
    {
        total = nextNodeId;
        if (offset >= total) {
            return (new NodeInfo[](0), total);
        }

        uint256 end = offset + limit;
        if (end > total) end = total;
        uint256 size = end - offset;

        result = new NodeInfo[](size);
        for (uint256 i = 0; i < size; i++) {
            result[i] = nodes[offset + i];
        }
    }
}
