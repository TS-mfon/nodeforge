// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import {Script, console2} from "forge-std/Script.sol";
import {NodeForgeRegistry} from "../src/NodeForgeRegistry.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        vm.startBroadcast(deployerPrivateKey);

        NodeForgeRegistry registry = new NodeForgeRegistry(deployer);
        console2.log("NodeForgeRegistry deployed at:", address(registry));

        vm.stopBroadcast();
    }
}
