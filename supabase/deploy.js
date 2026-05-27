const fs = require('fs');
const path = require('path');

const token = process.env.SUPABASE_ACCESS_TOKEN;
const projectRef = "wsrkqnyhgoyofrapstfv";
const functionSlug = "remove-bg";

async function run() {
  console.log("Starting deployment script...");

  // 1. Deploy the Function
  console.log("Reading function source...");
  const functionFilePath = path.join(__dirname, 'functions', 'remove-bg', 'index.ts');
  const fileContent = fs.readFileSync(functionFilePath, 'utf8');

  console.log("Bundling and deploying edge function...");
  const deployUrl = `https://api.supabase.com/v1/projects/${projectRef}/functions/deploy?slug=${functionSlug}`;

  // Since we want to use form-data, we can construct standard multipart/form-data body
  const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
  const metadata = JSON.stringify({
    entrypoint_path: "index.ts",
    name: "remove-bg",
    verify_jwt: true
  });

  let body = '';
  body += `--${boundary}\r\n`;
  body += `Content-Disposition: form-data; name="metadata"\r\n`;
  body += `Content-Type: application/json\r\n\r\n`;
  body += `${metadata}\r\n`;

  body += `--${boundary}\r\n`;
  body += `Content-Disposition: form-data; name="file"; filename="index.ts"\r\n`;
  body += `Content-Type: text/plain\r\n\r\n`;
  body += `${fileContent}\r\n`;
  body += `--${boundary}--\r\n`;

  const deployResponse = await fetch(deployUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': `multipart/form-data; boundary=${boundary}`
    },
    body: body
  });

  if (!deployResponse.ok) {
    const errText = await deployResponse.text();
    console.error("Function deploy failed:", deployResponse.status, deployResponse.statusText, errText);
    process.exit(1);
  }
  
  const deployJson = await deployResponse.json();
  console.log("Function deployed successfully!", deployJson);

  // 2. Set the Secret
  console.log("Setting REMOVE_BG_API_KEY secret in project secrets...");
  const secretsUrl = `https://api.supabase.com/v1/projects/${projectRef}/secrets`;
  const secretsBody = [
    {
      name: "REMOVE_BG_API_KEY",
      value: "RePFzRxxd8xQRAo6oVTRxaJR"
    }
  ];

  const secretsResponse = await fetch(secretsUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(secretsBody)
  });

  if (!secretsResponse.ok) {
    const errText = await secretsResponse.text();
    console.error("Setting secret failed:", secretsResponse.status, secretsResponse.statusText, errText);
    process.exit(1);
  }

  console.log("Secret REMOVE_BG_API_KEY set successfully!");
  console.log("Deployment and configuration completed with 100% success!");
}

run().catch(err => {
  console.error("Unexpected error in deployment script:", err);
  process.exit(1);
});
