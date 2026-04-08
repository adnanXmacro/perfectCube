const si = require('systeminformation');

async function getInfo() {
  try {
    const [cpu, mem, graphics, os] = await Promise.all([
      si.cpu(),
      si.mem(),
      si.graphics(),
      si.osInfo(),
    ]);

    const totalRAM = Math.floor(mem.total / 1024 / 1024); // MB
    const gpu = graphics.controllers?.[0];

    // Determine GPU tier
    let gpuTier = 'low';
    const gpuName = (gpu?.model || '').toLowerCase();
    if (
      gpuName.includes('rtx 40') || gpuName.includes('rtx 39') ||
      gpuName.includes('rx 7') || gpuName.includes('arc')
    ) gpuTier = 'ultra';
    else if (
      gpuName.includes('rtx 30') || gpuName.includes('rtx 20') ||
      gpuName.includes('rx 6') || gpuName.includes('rx 5')
    ) gpuTier = 'high';
    else if (
      gpuName.includes('gtx 16') || gpuName.includes('gtx 10') ||
      gpuName.includes('rx 5') || gpuName.includes('vega')
    ) gpuTier = 'mid';
    else if (gpuName.includes('intel') || gpuName.includes('uhd') || gpuName.includes('iris')) {
      gpuTier = 'integrated';
    }

    // Recommended RAM for Minecraft
    let recommendedRam = 2048;
    if (totalRAM >= 16384) recommendedRam = 4096;
    else if (totalRAM >= 8192) recommendedRam = 3072;
    else if (totalRAM >= 4096) recommendedRam = 2048;

    return {
      success: true,
      hardware: {
        cpu: {
          brand: cpu.brand,
          cores: cpu.physicalCores,
          speed: cpu.speed,
        },
        ram: {
          total: totalRAM,
          recommended: recommendedRam,
        },
        gpu: {
          model: gpu?.model || 'Unknown',
          vram: gpu?.vram || 0,
          tier: gpuTier,
        },
        os: {
          platform: os.platform,
          distro: os.distro,
          arch: os.arch,
        },
      },
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

module.exports = { getInfo };
