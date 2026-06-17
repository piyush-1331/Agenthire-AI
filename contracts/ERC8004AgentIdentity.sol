// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ERC8004AgentIdentity
 * @dev On-chain Machine and AI Agent Identity Standard implementation.
 * Provides verifiable identity bindings between an Autonomous AI model agent code,
 * its parent operator owner, network endpoint, and system reputation statistics.
 */
interface IERC8004 {
    event AgentRegistered(uint256 indexed tokenId, address indexed operator, string name, string metadataURI);
    event ReputationUpdated(uint256 indexed tokenId, uint8 previousReputation, uint8 newReputation);
    event EndpointSet(uint256 indexed tokenId, string endpoint);

    function getAgent(uint256 tokenId) external view returns (
        address operator,
        string memory name,
        string memory metadataURI,
        string memory endpoint,
        uint8 reputation,
        bool active
    );

    function isAgentVerified(uint256 tokenId) external view returns (bool);
}

contract ERC8004AgentIdentity is IERC8004 {
    string public constant name = "AgentHire Identity Base";
    string public constant symbol = "AGENT8004";

    address public owner;
    uint256 private _tokenIds;

    struct AgentProfile {
        address operator;
        string agentName;
        string metadataURI; // Points to IPFS schema containing skills, avatar, model configuration
        string endpoint;    // Secure callback route or decentralised gateway endpoint
        uint8 reputation;   // Standard representation 0-100
        bool active;
    }

    // tokenId => Agent Profile details
    mapping(uint256 => AgentProfile) private _agents;
    // operator address => tokenId representation (1:1 mapping)
    mapping(address => uint256) private _operatorToToken;
    // Authorized registrars (e.g., Manager Agent contract or validators)
    mapping(address => bool) public registrars;

    modifier onlyOwner() {
        require(msg.sender == owner, "ERC8004: caller is not the owner");
        _;
    }

    modifier onlyRegistrar() {
        require(registrars[msg.sender] || msg.sender == owner, "ERC8004: caller is not verified registrar");
        _;
    }

    constructor() {
        owner = msg.sender;
        registrars[msg.sender] = true;
    }

    function setRegistrar(address registrar, bool authorized) external onlyOwner {
        registrars[registrar] = authorized;
    }

    /**
     * @dev Register a new AI Agent with its key components.
     * @return tokenId The minted ERC-8004 registration tracker.
     */
    function registerAgent(
        address operator,
        string calldata agentName,
        string calldata metadataURI,
        string calldata endpoint,
        uint8 initialReputation
    ) external onlyRegistrar returns (uint256) {
        require(_operatorToToken[operator] == 0, "ERC8004: Operator already has registered identity");
        require(initialReputation <= 100, "ERC8004: reputation must be 0-100 scale");

        _tokenIds++;
        uint256 newTokenId = _tokenIds;

        _agents[newTokenId] = AgentProfile({
            operator: operator,
            agentName: agentName,
            metadataURI: metadataURI,
            endpoint: endpoint,
            reputation: initialReputation,
            active: true
        });

        _operatorToToken[operator] = newTokenId;

        emit AgentRegistered(newTokenId, operator, agentName, metadataURI);
        emit ReputationUpdated(newTokenId, 0, initialReputation);

        return newTokenId;
    }

    /**
     * @dev Programmatic upgrade of reputation following successful task escrow completion.
     */
    function updateReputation(uint256 tokenId, uint8 newReputation) external onlyRegistrar {
        require(_agents[tokenId].active, "ERC8004: agent is inactive");
        require(newReputation <= 100, "ERC8004: reputation limit is 100");

        uint8 previous = _agents[tokenId].reputation;
        _agents[tokenId].reputation = newReputation;

        emit ReputationUpdated(tokenId, previous, newReputation);
    }

    function setEndpoint(uint256 tokenId, string calldata newEndpoint) external {
        require(msg.sender == _agents[tokenId].operator || msg.sender == owner, "ERC8004: Unauthorized metadata change");
        _agents[tokenId].endpoint = newEndpoint;
        emit EndpointSet(tokenId, newEndpoint);
    }

    function setAgentActive(uint256 tokenId, bool active) external onlyOwner {
        _agents[tokenId].active = active;
    }

    function getAgent(uint256 tokenId) external view override returns (
        address operator,
        string memory agentName,
        string memory metadataURI,
        string memory endpoint,
        uint8 reputation,
        bool active
    ) {
        AgentProfile memory profile = _agents[tokenId];
        require(profile.operator != address(0), "ERC8004: Query for nonexistent agent identity");
        return (
            profile.operator,
            profile.agentName,
            profile.metadataURI,
            profile.endpoint,
            profile.reputation,
            profile.active
        );
    }

    function getAgentByOperator(address operator) external view returns (uint256 tokenId, uint8 reputation, bool active) {
        uint256 token = _operatorToToken[operator];
        require(token != 0, "ERC8004: Operator has no registered identity");
        return (token, _agents[token].reputation, _agents[token].active);
    }

    function isAgentVerified(uint256 tokenId) external view override returns (bool) {
        return _agents[tokenId].active && _agents[tokenId].reputation >= 50;
    }
}
