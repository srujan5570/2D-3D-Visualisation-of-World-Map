// City coordinates for Indian cities
const cities = [
    {
        name: 'Hyderabad',
        latitude: 17.3850,
        longitude: 78.4867,
        description: 'Hyderabad - You have pointed the city Hyderabad.'
    },
    {
        name: 'Bangalore',
        latitude: 12.9716,
        longitude: 77.5946,
        description: 'Bangalore - You have pointed the city Bangalore.'
    },
    {
        name: 'Chennai',
        latitude: 13.0827,
        longitude: 80.2707,
        description: 'Chennai - You have pointed the city Chennai.'
    },
    {
        name: 'Mumbai',
        latitude: 19.0760,
        longitude: 72.8777,
        description: 'Mumbai - You have pointed the city Mumbai.'
    }
];

// Global variables
let viewer;
let leafletMap;
let currentView = '3D';
let cityMarkers = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', async function() {
    await initializeCesium3D();
    setupEventListeners();
});

// Initialize Cesium 3D Globe
async function initializeCesium3D() {
    try {
        // Set Cesium Ion access token (using default for demo)
        Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlYWE1OWUxNy1mMWZiLTQzYjYtYTQ0OS1kMWFjYmFkNjc5YzciLCJpZCI6NTc3MzMsImlhdCI6MTYyNzg0NTE4Mn0.XcKpgANiY19MC4bdFUXMVEBToBmqS8kuYpUlxJHYZxk';
        
        // Create the Cesium viewer with basic configuration
        viewer = new Cesium.Viewer('cesiumContainer', {
            homeButton: false,
            sceneModePicker: false,
            baseLayerPicker: true,
            navigationHelpButton: false,
            animation: false,
            timeline: false,
            fullscreenButton: false,
            vrButton: false,
            geocoder: false,
            infoBox: true,
            selectionIndicator: true
        });
        
        // Try to add terrain after viewer creation
        try {
            const terrainProvider = await Cesium.createWorldTerrainAsync();
            viewer.terrainProvider = terrainProvider;
        } catch (terrainError) {
            console.warn('World terrain not available, using default terrain:', terrainError);
        }
        
        // Enable lighting based on sun/moon positions
        viewer.scene.globe.enableLighting = true;
        
        // Add city markers to 3D globe
        addCityMarkers3D();
        
        // Set initial view to show India
        viewer.camera.setView({
            destination: Cesium.Cartesian3.fromDegrees(78.9629, 20.5937, 2000000),
            orientation: {
                heading: Cesium.Math.toRadians(0.0),
                pitch: Cesium.Math.toRadians(-45.0),
                roll: 0.0
            }
        });
        
        // Hide loading indicator
        document.getElementById('loadingIndicator').style.display = 'none';
        
    } catch (error) {
        console.error('Error initializing Cesium:', error);
        document.getElementById('loadingIndicator').innerHTML = 'Error loading 3D map. Please refresh the page.';
    }
}

// Initialize Leaflet 2D Map
function initializeLeaflet2D() {
    if (leafletMap) {
        return; // Already initialized
    }
    
    try {
        // Create Leaflet map
        leafletMap = L.map('leafletContainer').setView([20.5937, 78.9629], 5);
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18
        }).addTo(leafletMap);
        
        // Add city markers to 2D map
        addCityMarkers2D();
        
    } catch (error) {
        console.error('Error initializing Leaflet:', error);
    }
}

// Add city markers to 3D globe
function addCityMarkers3D() {
    cities.forEach(city => {
        // Create a pin entity
        const entity = viewer.entities.add({
            name: city.name,
            position: Cesium.Cartesian3.fromDegrees(city.longitude, city.latitude),
            billboard: {
                image: createCityPin(city.name),
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                scale: 1.0,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND
            },
            label: {
                text: city.name,
                font: '14pt sans-serif',
                pixelOffset: new Cesium.Cartesian2(0, -50),
                fillColor: Cesium.Color.WHITE,
                outlineColor: Cesium.Color.BLACK,
                outlineWidth: 2,
                style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND
            },
            description: `
                <div style="font-family: Arial, sans-serif;">
                    <h3 style="color: #667eea; margin-top: 0;">${city.name}</h3>
                    <p><strong>Coordinates:</strong> ${city.latitude.toFixed(4)}°N, ${city.longitude.toFixed(4)}°E</p>
                    <p>${city.description}</p>
                </div>
            `
        });
        
        cityMarkers.push(entity);
    });
}

// Add city markers to 2D map
function addCityMarkers2D() {
    cities.forEach(city => {
        const marker = L.marker([city.latitude, city.longitude])
            .addTo(leafletMap)
            .bindPopup(`
                <div style="font-family: Arial, sans-serif;">
                    <h3 style="color: #667eea; margin-top: 0;">${city.name}</h3>
                    <p><strong>Coordinates:</strong> ${city.latitude.toFixed(4)}°N, ${city.longitude.toFixed(4)}°E</p>
                    <p>${city.description}</p>
                </div>
            `);
        
        cityMarkers.push(marker);
    });
}

// Create a custom pin image for cities
function createCityPin(cityName) {
    const canvas = document.createElement('canvas');
    canvas.width = 48;
    canvas.height = 48;
    const ctx = canvas.getContext('2d');
    
    // Draw pin background
    ctx.fillStyle = '#667eea';
    ctx.beginPath();
    ctx.arc(24, 20, 15, 0, 2 * Math.PI);
    ctx.fill();
    
    // Draw pin point
    ctx.beginPath();
    ctx.moveTo(24, 35);
    ctx.lineTo(15, 25);
    ctx.lineTo(33, 25);
    ctx.closePath();
    ctx.fill();
    
    // Draw white center
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(24, 20, 8, 0, 2 * Math.PI);
    ctx.fill();
    
    // Add city initial
    ctx.fillStyle = '#667eea';
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(cityName.charAt(0), 24, 25);
    
    return canvas.toDataURL();
}

// Setup event listeners
function setupEventListeners() {
    // 3D View button
    document.getElementById('view3D').addEventListener('click', function() {
        switchTo3D();
    });
    
    // 2D View button
    document.getElementById('view2D').addEventListener('click', function() {
        switchTo2D();
    });
    
    // Reset View button
    document.getElementById('resetView').addEventListener('click', function() {
        resetView();
    });
}

// Switch to 3D view
function switchTo3D() {
    if (currentView === '3D') return;
    
    currentView = '3D';
    document.getElementById('cesiumContainer').style.display = 'block';
    document.getElementById('leafletContainer').style.display = 'none';
    
    // Update button states
    document.getElementById('view3D').classList.add('active');
    document.getElementById('view2D').classList.remove('active');
    
    // Resize Cesium viewer
    if (viewer) {
        viewer.resize();
    }
}

// Switch to 2D view
function switchTo2D() {
    if (currentView === '2D') return;
    
    // Initialize 2D map if not already done
    if (!leafletMap) {
        initializeLeaflet2D();
    }
    
    currentView = '2D';
    document.getElementById('cesiumContainer').style.display = 'none';
    document.getElementById('leafletContainer').style.display = 'block';
    
    // Update button states
    document.getElementById('view2D').classList.add('active');
    document.getElementById('view3D').classList.remove('active');
    
    // Invalidate Leaflet map size
    setTimeout(() => {
        if (leafletMap) {
            leafletMap.invalidateSize();
        }
    }, 100);
}

// Reset view to show all cities
function resetView() {
    if (currentView === '3D' && viewer) {
        // Reset 3D view to show India
        viewer.camera.setView({
            destination: Cesium.Cartesian3.fromDegrees(78.9629, 20.5937, 2000000),
            orientation: {
                heading: Cesium.Math.toRadians(0.0),
                pitch: Cesium.Math.toRadians(-45.0),
                roll: 0.0
            }
        });
    } else if (currentView === '2D' && leafletMap) {
        // Reset 2D view to show India
        leafletMap.setView([20.5937, 78.9629], 5);
    }
}

// Handle window resize
window.addEventListener('resize', function() {
    if (viewer) {
        viewer.resize();
    }
    if (leafletMap) {
        leafletMap.invalidateSize();
    }
});

// Error handling for Cesium
window.addEventListener('error', function(e) {
    if (e.message && e.message.includes('Cesium')) {
        console.error('Cesium error:', e);
        document.getElementById('loadingIndicator').innerHTML = 'Error loading 3D map. Switching to 2D view...';
        setTimeout(() => {
            switchTo2D();
            document.getElementById('loadingIndicator').style.display = 'none';
        }, 2000);
    }
});