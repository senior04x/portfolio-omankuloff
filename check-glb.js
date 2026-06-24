const fs = require('fs');

const buffer = fs.readFileSync('plush+doll+3d+model.glb');
// GLB has a 12 byte header: magic (4), version (4), length (4)
const magic = buffer.readUInt32LE(0);
if (magic !== 0x46546C67) {
    console.log("Not a GLB");
    process.exit(1);
}

const chunk1Len = buffer.readUInt32LE(12);
const chunk1Type = buffer.readUInt32LE(16);

if (chunk1Type === 0x4E4F534A) { // 'JSON'
    const jsonStr = buffer.toString('utf8', 20, 20 + chunk1Len);
    const json = JSON.parse(jsonStr);
    
    console.log("Meshes:");
    if (json.meshes) {
        json.meshes.forEach((m, i) => console.log(i, m.name));
    }
    console.log("\nNodes:");
    if (json.nodes) {
        json.nodes.forEach((n, i) => console.log(i, n.name, n.mesh !== undefined ? 'Mesh: ' + n.mesh : ''));
    }
    console.log("\nMaterials:");
    if (json.materials) {
        json.materials.forEach((m, i) => console.log(i, m.name));
    }
}
