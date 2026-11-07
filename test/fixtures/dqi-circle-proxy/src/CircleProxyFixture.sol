// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @dev Minimal Circle-like implementation for exercising implementation() proxy discovery.
contract CircleImplementationFixture {
    mapping(address => bool) private _blacklisted;
    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;
    bool private _paused;
    function name() external pure returns (string memory) { return "USD Coin"; }
    function symbol() external pure returns (string memory) { return "USDC"; }
    function decimals() external pure returns (uint8) { return 6; }
    function paused() external view returns (bool) { return _paused; }
    function owner() external pure returns (address) { return address(uint160(0xa1)); }
    function masterMinter() external pure returns (address) { return address(uint160(0xa2)); }
    function pauser() external pure returns (address) { return address(uint160(0xa3)); }
    function blacklister() external pure returns (address) { return address(uint160(0xa4)); }
    function rescuer() external pure returns (address) { return address(uint160(0xa5)); }
    function isBlacklisted(address account) external view returns (bool) { return _blacklisted[account]; }
    function setBlacklisted(address account, bool value) external { _blacklisted[account] = value; }
    function setPaused(bool value) external { _paused = value; }
    function balanceOf(address account) external view returns (uint256) { return _balances[account]; }
    function allowance(address owner_, address spender) external view returns (uint256) { return _allowances[owner_][spender]; }
    function setBalance(address account, uint256 amount) external { _balances[account] = amount; }
    function transfer(address recipient, uint256 amount) external returns (bool) {
        _transfer(msg.sender, recipient, amount);
        return true;
    }
    function approve(address spender, uint256 amount) external returns (bool) {
        require(!_paused, "paused");
        require(!_blacklisted[msg.sender] && !_blacklisted[spender], "blacklisted");
        _allowances[msg.sender][spender] = amount;
        return true;
    }
    function transferFrom(address owner_, address recipient, uint256 amount) external returns (bool) {
        uint256 currentAllowance = _allowances[owner_][msg.sender];
        require(currentAllowance >= amount, "allowance");
        _allowances[owner_][msg.sender] = currentAllowance - amount;
        _transfer(owner_, recipient, amount);
        return true;
    }
    function _transfer(address owner_, address recipient, uint256 amount) private {
        require(!_paused, "paused");
        require(!_blacklisted[owner_] && !_blacklisted[recipient], "blacklisted");
        require(_balances[owner_] >= amount, "balance");
        _balances[owner_] -= amount;
        _balances[recipient] += amount;
    }
}

/// @dev Deliberately stores its implementation in ordinary slot zero, not ERC-1967.
contract CircleProxyFixture {
    address private _implementation;
    address private _admin;

    constructor(address implementation_, address admin_) { _implementation = implementation_; _admin = admin_; }

    function implementation() external view returns (address) { return _implementation; }
    function admin() external view returns (address) { return _admin; }

    fallback() external payable {
        address implementation_ = _implementation;
        assembly {
            calldatacopy(0, 0, calldatasize())
            let result := delegatecall(gas(), implementation_, 0, calldatasize(), 0, 0)
            returndatacopy(0, 0, returndatasize())
            switch result case 0 { revert(0, returndatasize()) } default { return(0, returndatasize()) }
        }
    }
}

contract SafeSingletonFixture {
    function VERSION() external pure returns (string memory) { return "1.4.1"; }
}

contract SafeProxyFixture {
    address private immutable _singleton;
    address[] private _owners;
    uint256 private _threshold;
    address[] private _modules;
    mapping(address => uint256) private _moduleIndex;

    address private constant SENTINEL = address(1);
    bytes32 private constant GUARD_SLOT = 0x4a204f620c8c5ccdca3fd54d003badd85ba500436a431f0cbda4f558c93c34c8;
    bytes32 private constant FALLBACK_SLOT = 0x6c9a6c4a39284e37ed1cf53d337577d14212a4870fb976a4366c693b939918d5;

    constructor(address singleton_, address[] memory owners_, uint256 threshold_, address guard_, address fallback_, uint256 moduleCount) {
        _singleton = singleton_;
        _owners = owners_;
        _threshold = threshold_;
        for (uint256 i; i < moduleCount; ++i) {
            address module = address(uint160(0x1000 + i));
            _modules.push(module);
            _moduleIndex[module] = i + 1;
        }
        assembly { sstore(GUARD_SLOT, guard_) sstore(FALLBACK_SLOT, fallback_) }
    }

    function masterCopy() external view returns (address) { return _singleton; }
    function getOwners() external view returns (address[] memory) { return _owners; }
    function getThreshold() external view returns (uint256) { return _threshold; }

    function getModulesPaginated(address start, uint256 pageSize) external view returns (address[] memory array, address next) {
        uint256 cursor = start == SENTINEL ? 0 : _moduleIndex[start];
        require(start == SENTINEL || cursor != 0, "unknown cursor");
        uint256 count = _modules.length - cursor;
        if (count > pageSize) count = pageSize;
        array = new address[](count);
        for (uint256 i; i < count; ++i) array[i] = _modules[cursor + i];
        next = count == _modules.length - cursor ? SENTINEL : array[count - 1];
    }
}

contract SP1VerifierFixture {
    function VERSION() external pure returns (string memory) { return "v6.1.0"; }
    function VERIFIER_HASH() external pure returns (bytes32) { return 0x1234567800000000000000000000000000000000000000000000000000000000; }
    function VK_ROOT() external pure returns (bytes32) { return 0xaabbccdd00000000000000000000000000000000000000000000000000000000; }
}

contract SP1GatewayFixture {
    struct Route { address verifier; bool frozen; }
    mapping(bytes4 => Route) public routes;
    function setRoute(bytes4 selector, address verifier, bool frozen) external { routes[selector] = Route(verifier, frozen); }
}

contract PrfReferenceFixture {
    address private immutable _owner;
    constructor(address owner_) { _owner = owner_; }
    function owner() external view returns (address) { return _owner; }
}
