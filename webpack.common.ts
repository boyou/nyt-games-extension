import path from "path";
import webpack from "webpack";
import CopyWebpackPlugin from "copy-webpack-plugin";
import Dotenv from "dotenv-webpack";

const config: webpack.Configuration = {
  entry: {
    content: "./src/content.ts",
    popup: "./src/popup.ts",
  },
  resolve: {
    alias: {
      "~*": path.resolve(__dirname, "src/*"),
    },
    extensions: [".ts"],
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        loader: "ts-loader",
        exclude: /node_modules/,
      },
    ],
  },
  output: {
    filename: "[name].js",
    path: path.resolve(__dirname, "dist"),
    clean: true, // Clean the output directory before emit.
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [{ from: "static" }],
    }),
    new Dotenv(),
  ],
};

export default config;
