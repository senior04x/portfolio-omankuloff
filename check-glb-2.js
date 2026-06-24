const fs = require('fs');

const buffer = fs.readFileSync('plush+doll+3d+model.glb');
const chunk1Len = buffer.readUInt32LE(12);
const jsonStr = buffer.toString('utf8', 20, 20 + chunk1Len);
const json = JSON.parse(jsonStr);

console.log("Images:", json.images ? json.images.length : 0);
console.log("Textures:", json.textures ? json.textures.length : 0);
console.log("Materials:", json.materials ? json.materials.length : 0);
if (json.meshes && json.meshes[0].primitives) {
    console.log("Attributes:", Object.keys(json.meshes[0].primitives[0].attributes));
}
