// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract ConstantProductAMM {
    IERC20 public token;
    IERC20 public usd;

    uint256 public reserveToken;
    uint256 public reserveUSD;

    constructor(address _token, address _usd) {
        token = IERC20(_token);
        usd = IERC20(_usd);
    }

    function addLiquidity(uint amountToken, uint amountUSD) external {
        token.transferFrom(msg.sender, address(this), amountToken);
        usd.transferFrom(msg.sender, address(this), amountUSD);
        reserveToken += (amountToken);
        reserveUSD += (amountUSD);
    }

    function getPrice() public view returns (uint) {
        if (reserveToken == 0) return 0;
        return (reserveUSD * 1e18) / reserveToken;
    }

    function sellTokens(uint amountToken) external returns (uint amountOut) {
        require(amountToken > 0, "zero amount");

        token.transferFrom(msg.sender, address(this), amountToken);

        uint256 newTokenReserve = reserveToken + amountToken;
        uint256 newUSDReserve = (reserveToken * reserveUSD) / newTokenReserve;
        amountOut = reserveUSD - newUSDReserve;

        usd.transfer(msg.sender, amountOut);

        reserveToken = (newTokenReserve);
        reserveUSD = (newUSDReserve);
    }
}
