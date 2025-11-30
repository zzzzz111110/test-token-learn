// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockUSD is ERC20 {
    constructor() ERC20("MockUSD", "mUSD") {
        _mint(msg.sender, 10_000_000 * 1e18);
    }
}
