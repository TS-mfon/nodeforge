// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Test, console2} from "forge-std/Test.sol";
import {NodeForgeRegistry} from "../src/NodeForgeRegistry.sol";

contract NodeForgeRegistryTest is Test {
    NodeForgeRegistry public registry;

    address public owner = address(0x1);
    address public operator1 = address(0x2);
    address public operator2 = address(0x3);

    uint256 public constant STAKE_AMOUNT = 0.1 ether;

    function setUp() public {
        vm.prank(owner);
        registry = new NodeForgeRegistry(owner);

        // Fund operators
        vm.deal(operator1, 10 ether);
        vm.deal(operator2, 10 ether);
    }

    // --- Registration Tests ---

    function test_registerNode() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}(
            "NVIDIA A100 80GB",
            80,
            256,
            4,
            0.001 ether,
            0.0001 ether
        );

        assertEq(nodeId, 0);
        assertEq(registry.totalNodes(), 1);

        NodeForgeRegistry.NodeInfo memory node = registry.getNode(nodeId);
        assertEq(node.operator, operator1);
        assertEq(keccak256(bytes(node.gpuModel)), keccak256(bytes("NVIDIA A100 80GB")));
        assertEq(node.vramGB, 80);
        assertEq(node.ramGB, 256);
        assertEq(node.storageTB, 4);
        assertEq(node.pricePerGPUHour, 0.001 ether);
        assertEq(node.pricePerCPUHour, 0.0001 ether);
        assertEq(node.stakedCollateral, STAKE_AMOUNT);
        assertTrue(node.online);
        assertEq(node.reputationScore, 5000); // 50%
    }

    function test_registerNode_revertsOnInsufficientStake() public {
        vm.prank(operator1);
        vm.expectRevert(NodeForgeRegistry.InsufficientStake.selector);
        registry.registerNode{value: 0.001 ether}(
            "NVIDIA A100",
            80,
            256,
            4,
            0.001 ether,
            0.0001 ether
        );
    }

    function test_registerMultipleNodes() public {
        vm.startPrank(operator1);
        uint256 id1 = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);
        uint256 id2 = registry.registerNode{value: STAKE_AMOUNT}("H100", 80, 512, 8, 0.002 ether, 0.0002 ether);
        vm.stopPrank();

        assertEq(id1, 0);
        assertEq(id2, 1);
        assertEq(registry.totalNodes(), 2);

        uint256[] memory operatorNodeIds = registry.getOperatorNodes(operator1);
        assertEq(operatorNodeIds.length, 2);
        assertEq(operatorNodeIds[0], 0);
        assertEq(operatorNodeIds[1], 1);
    }

    // --- Pricing Tests ---

    function test_updatePricing() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}(
            "A100",
            80,
            256,
            4,
            0.001 ether,
            0.0001 ether
        );

        vm.prank(operator1);
        registry.updatePricing(nodeId, 0.002 ether, 0.0002 ether);

        NodeForgeRegistry.NodeInfo memory node = registry.getNode(nodeId);
        assertEq(node.pricePerGPUHour, 0.002 ether);
        assertEq(node.pricePerCPUHour, 0.0002 ether);
    }

    function test_updatePricing_revertsForNonOperator() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        vm.prank(operator2);
        vm.expectRevert(NodeForgeRegistry.NotNodeOperator.selector);
        registry.updatePricing(nodeId, 0.002 ether, 0.0002 ether);
    }

    // --- Online Status Tests ---

    function test_setOnlineStatus() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        assertTrue(registry.getNode(nodeId).online);

        vm.prank(operator1);
        registry.setOnlineStatus(nodeId, false);
        assertFalse(registry.getNode(nodeId).online);

        vm.prank(operator1);
        registry.setOnlineStatus(nodeId, true);
        assertTrue(registry.getNode(nodeId).online);
    }

    // --- Job Completion Tests ---

    function test_completeJob_success() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        uint256 initialReputation = registry.getNode(nodeId).reputationScore;

        vm.prank(owner);
        registry.completeJob(nodeId, true);

        NodeForgeRegistry.NodeInfo memory node = registry.getNode(nodeId);
        assertEq(node.jobsCompleted, 1);
        assertEq(node.jobsFailed, 0);
        assertEq(node.reputationScore, initialReputation + 50);
    }

    function test_completeJob_failure() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        uint256 initialReputation = registry.getNode(nodeId).reputationScore;

        vm.prank(owner);
        registry.completeJob(nodeId, false);

        NodeForgeRegistry.NodeInfo memory node = registry.getNode(nodeId);
        assertEq(node.jobsCompleted, 0);
        assertEq(node.jobsFailed, 1);
        assertEq(node.reputationScore, initialReputation - 200);
    }

    function test_reputation_capped_at_max() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        // Complete many successful jobs to max out reputation
        for (uint256 i = 0; i < 200; i++) {
            vm.prank(owner);
            registry.completeJob(nodeId, true);
        }

        NodeForgeRegistry.NodeInfo memory node = registry.getNode(nodeId);
        assertEq(node.reputationScore, 10_000); // Max 100%
    }

    function test_reputation_floors_at_zero() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        // Fail many jobs
        for (uint256 i = 0; i < 50; i++) {
            vm.prank(owner);
            registry.completeJob(nodeId, false);
        }

        NodeForgeRegistry.NodeInfo memory node = registry.getNode(nodeId);
        assertEq(node.reputationScore, 0);
    }

    function test_completeJob_revertsForNonOwner() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        vm.prank(operator1);
        vm.expectRevert();
        registry.completeJob(nodeId, true);
    }

    // --- Staking Tests ---

    function test_stake() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        vm.prank(operator1);
        registry.stake{value: 0.05 ether}(nodeId);

        assertEq(registry.getNode(nodeId).stakedCollateral, STAKE_AMOUNT + 0.05 ether);
    }

    function test_stake_revertsOnZero() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        vm.prank(operator1);
        vm.expectRevert(NodeForgeRegistry.InvalidAmount.selector);
        registry.stake{value: 0}(nodeId);
    }

    function test_unstake() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        uint256 balBefore = operator1.balance;

        vm.prank(operator1);
        registry.unstake(nodeId, 0.05 ether);

        assertEq(registry.getNode(nodeId).stakedCollateral, STAKE_AMOUNT - 0.05 ether);
        assertEq(operator1.balance, balBefore + 0.05 ether);
    }

    function test_unstake_full_setsOffline() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        vm.prank(operator1);
        registry.unstake(nodeId, STAKE_AMOUNT);

        NodeForgeRegistry.NodeInfo memory node = registry.getNode(nodeId);
        assertEq(node.stakedCollateral, 0);
        assertFalse(node.online);
    }

    function test_unstake_revertsIfBelowMinimum() public {
        vm.prank(operator1);
        uint256 nodeId = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        // Try to unstake to below MIN_STAKE but not zero
        vm.prank(operator1);
        vm.expectRevert(NodeForgeRegistry.InsufficientStake.selector);
        registry.unstake(nodeId, STAKE_AMOUNT - 0.001 ether);
    }

    // --- View Tests ---

    function test_getNode_revertsForInvalid() public {
        vm.expectRevert(NodeForgeRegistry.NodeNotFound.selector);
        registry.getNode(999);
    }

    function test_getOperatorNodes() public {
        vm.startPrank(operator1);
        registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);
        registry.registerNode{value: STAKE_AMOUNT}("H100", 80, 512, 8, 0.002 ether, 0.0002 ether);
        vm.stopPrank();

        uint256[] memory nodeIds = registry.getOperatorNodes(operator1);
        assertEq(nodeIds.length, 2);
    }

    function test_getOnlineNodeCount() public {
        vm.prank(operator1);
        uint256 id1 = registry.registerNode{value: STAKE_AMOUNT}("A100", 80, 256, 4, 0.001 ether, 0.0001 ether);

        vm.prank(operator2);
        registry.registerNode{value: STAKE_AMOUNT}("H100", 80, 512, 8, 0.002 ether, 0.0002 ether);

        assertEq(registry.getOnlineNodeCount(), 2);

        vm.prank(operator1);
        registry.setOnlineStatus(id1, false);

        assertEq(registry.getOnlineNodeCount(), 1);
    }

    function test_getNodesPaginated() public {
        vm.startPrank(operator1);
        for (uint256 i = 0; i < 5; i++) {
            registry.registerNode{value: STAKE_AMOUNT}("GPU", 80, 256, 4, 0.001 ether, 0.0001 ether);
        }
        vm.stopPrank();

        (NodeForgeRegistry.NodeInfo[] memory page, uint256 total) = registry.getNodesPaginated(1, 3);
        assertEq(total, 5);
        assertEq(page.length, 3);
        assertEq(page[0].operator, operator1);
    }
}
