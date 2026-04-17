/**
 * Pinecone Index Setup Script
 * Creates the required index for document storage
 */
import * as dotenv from "dotenv";
import * as path from "path";
import { Pinecone } from "@pinecone-database/pinecone";

dotenv.config({ path: path.join(__dirname, "..", ".env") });

async function setupPineconeIndex() {
  if (!process.env.PINECONE_API_KEY) {
    console.error("❌ PINECONE_API_KEY is not set in .env file");
    process.exit(1);
  }

  const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  const indexName = process.env.PINECONE_INDEX_NAME || "langchain-docs";

  try {
    console.log(`🔍 Checking if index "${indexName}" exists...`);
    
    const indexes = await pinecone.listIndexes();
    const indexExists = indexes.indexes?.some(idx => idx.name === indexName);

    if (indexExists) {
      console.log(`✓ Index "${indexName}" already exists`);
      return;
    }

    console.log(`📝 Creating index "${indexName}"...`);
    
    await pinecone.createIndex({
      name: indexName,
      dimension: 1536, // OpenAI embedding dimension
      metric: "cosine",
      spec: {
        serverless: {
          cloud: "aws",
          region: "us-east-1",
        },
      },
    });

    console.log(`✓ Index "${indexName}" created successfully`);
    console.log("\n⏳ Waiting for index to be ready (this may take a minute)...");
    
    // Wait for index to be ready
    await new Promise(resolve => setTimeout(resolve, 60000));
    
    console.log("✓ Setup complete!");
  } catch (error) {
    console.error("❌ Error setting up Pinecone:", error);
    process.exit(1);
  }
}

setupPineconeIndex();