// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract SpinAndWin is ReentrancyGuard, Ownable {
    IERC20 public cusdToken;
    uint256 public spinFee;
    
    event SpinResult(address indexed user, uint256 reward, uint256 random);
    event FeeUpdated(uint256 newFee);
    
    constructor(address _cusdToken, uint256 _spinFee) Ownable(msg.sender) {
        cusdToken = IERC20(_cusdToken);
        spinFee = _spinFee;
    }
    
    function spin() external nonReentrant {
        // Transfer spin fee from user to contract
        require(
            cusdToken.transferFrom(msg.sender, address(this), spinFee),
            "Transfer failed"
        );
        
        // Generate pseudo-random number (0-99)
        uint256 random = uint256(
            keccak256(
                abi.encodePacked(
                    block.timestamp,
                    msg.sender,
                    block.prevrandao
                )
            )
        ) % 100;
        
        uint256 reward = 0;
        
        // Reward logic based on probability
        if (random < 50) {
            // 50% chance - lose (0x)
            reward = 0;
        } else if (random < 75) {
            // 25% chance - win 2x
            reward = spinFee * 2;
        } else if (random < 90) {
            // 15% chance - win 3x
            reward = spinFee * 3;
        } else {
            // 10% chance - win 5x
            reward = spinFee * 5;
        }
        
        // Transfer reward if won
        if (reward > 0) {
            require(
                cusdToken.transfer(msg.sender, reward),
                "Reward transfer failed"
            );
        }
        
        emit SpinResult(msg.sender, reward, random);
    }
    
    function getContractBalance() external view returns (uint256) {
        return cusdToken.balanceOf(address(this));
    }
    
    function ownerWithdraw(uint256 amount) external onlyOwner {
        require(
            cusdToken.transfer(owner(), amount),
            "Withdrawal failed"
        );
    }
    
    function updateSpinFee(uint256 _newFee) external onlyOwner {
        spinFee = _newFee;
        emit FeeUpdated(_newFee);
    }
}
