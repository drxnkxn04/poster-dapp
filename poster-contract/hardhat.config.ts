import hardhatToolboxViemPlugin from "@nomicfoundation/hardhat-toolbox-viem";
import { defineConfig } from "hardhat/config";

export default defineConfig({
  plugins: [hardhatToolboxViemPlugin],

  solidity: {
    profiles: {
      "default": {
        version: "0.8.28",
      },
      production: {
        version: "0.8.28",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
        },
      },
    },
  },

  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    sepolia: {
      type: "http",
      chainType: "l1",
      url: "https://ethereum-sepolia-rpc.publicnode.com",
      accounts: [
        "df21dc172eadeb8166333e129f4100dbc3a97bf6b96bd9a56e364c5c7e826ab4",
      ],
      chainId: 11155111,
      timeout: 200000,
    },
  },

  verify: {
    etherscan: {
      apiKey: "IJ1NS23MBNPNM4VHII9851CJVGKDZ8KI8B",
    },
  },
});
