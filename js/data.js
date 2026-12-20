// One catalogue supplies the homepage, shop, price list and cart.
// Prices are demonstration amounts in whole Pakistani rupees.
// Each id also names a photo under images/products/.
const departments = {
  EE: 'Electrical Engineering',
  ME: 'Mechanical Engineering',
  AE: 'Aerospace Engineering',
  CE: 'Computer Engineering'
};

const products = [
  {
    id: 'ee01', name: 'Arduino Uno R3', department: 'EE', price: 1850,
    spec: 'ATmega328P · 16 MHz', category: 'Boards',
    description: 'A good first board for reading sensors and controlling LEDs or motors. It has 14 digital pins and six analogue inputs.'
  },
  {
    id: 'me01', name: 'Digital Caliper', department: 'ME', price: 2450,
    spec: '0–150 mm · LCD readout', category: 'Tools',
    description: 'Measure the thickness of a plate, the inside of a bore or the depth of a slot. Switch between millimetres and inches.'
  },
  {
    id: 'ce01', name: 'Raspberry Pi 4 Model B', department: 'CE', price: 18500,
    spec: '4 GB RAM · Quad-core', category: 'Boards', low: true,
    description: 'A small Linux computer for coding, computer vision and network projects. Connect a monitor through micro HDMI or use it over a network.'
  },
  {
    id: 'ae01', name: 'Micro Servo Motor', department: 'AE', price: 520,
    spec: 'Sub-micro · Three-wire lead', category: 'Motors',
    description: 'Move a model control surface or position a sensor with a small, lightweight servo. Useful for testing linkages on the bench.'
  },
  {
    id: 'ee05', name: 'HC-SR04 Ultrasonic Sensor', department: 'EE', price: 320,
    spec: '2–400 cm · 5 V', category: 'Sensors',
    description: 'Measure distance by timing an ultrasonic echo. Use it in a parking indicator, a small robot or a distance meter.'
  },
  {
    id: 'ce02', name: 'ESP32-C3 Mini', department: 'CE', price: 1350,
    spec: 'Wi-Fi · Bluetooth LE', category: 'Boards',
    description: 'A compact RISC-V development board for wireless sensors and connected devices. Prototype a Wi-Fi data logger or Bluetooth remote.'
  },
  {
    id: 'me02', name: 'Stepper Motor', department: 'ME', price: 2100,
    spec: 'Bipolar · 200 steps per turn', category: 'Motors',
    description: 'Move a mechanism in small, repeatable steps. A useful choice for a plotter or a positioning stage with a separate driver.'
  },
  {
    id: 'ee02', name: 'Digital Multimeter', department: 'EE', price: 1450,
    spec: 'Voltage, current & resistance', category: 'Tools', low: true,
    description: 'A handheld meter with test leads for checking components and troubleshooting low-voltage breadboard circuits.'
  },
  {
    id: 'ee04', name: 'Solderless Breadboard', department: 'EE', price: 420,
    spec: 'Full size · 830 tie points', category: 'Components',
    description: 'Try a circuit before soldering. The centre groove fits through-hole ICs and the long power rails keep connections tidy.'
  },
  {
    id: 'ee03', name: 'Jumper Wires', department: 'EE', price: 250,
    spec: 'Male to male · Pack of 20', category: 'Components',
    description: 'A colour-coded ribbon of 6-inch wires. Separate individual leads to connect an Arduino to a breadboard.'
  },
  {
    id: 'ee06', name: 'Resistor Assortment', department: 'EE', price: 780,
    spec: '¼ W · 500 pieces', category: 'Components',
    description: 'A mix of through-hole resistor values for LED circuits, voltage dividers and other first-year electronics experiments.'
  },
  {
    id: 'me03', name: 'Micro Gearmotor', department: 'ME', price: 1150,
    spec: '175 rpm · 6–12 V', category: 'Motors',
    description: 'A compact DC motor with a metal reduction gearbox for small wheels, levers and low-speed mechanisms.'
  },
  {
    id: 'me04', name: 'Bar Load Cell', department: 'ME', price: 680,
    spec: 'TAL220B · 5 kg', category: 'Sensors',
    description: 'Measure changes in load with a strain gauge bar. Pair it with a load cell amplifier for a digital scale project.'
  },
  {
    id: 'me05', name: 'Rotary Encoder', department: 'ME', price: 2600,
    spec: 'Quadrature · 200 P/R', category: 'Sensors', low: true,
    description: 'Read shaft rotation and direction from two pulse signals. Try it as a feedback sensor in a speed control experiment.'
  },
  {
    id: 'me06', name: 'Pocket Screwdriver Set', department: 'ME', price: 800,
    spec: 'Pen handle · Swappable bits', category: 'Tools',
    description: 'A compact driver with interchangeable tips for instrument cases, small assemblies and electronics repairs.'
  },
  {
    id: 'ae02', name: 'Brushless Gimbal Motor', department: 'AE', price: 3300,
    spec: 'Three-phase · Direct drive', category: 'Motors',
    description: 'A low-speed brushless motor for camera stabilisation and gimbal experiments. Use a matching gimbal controller.'
  },
  {
    id: 'ae03', name: 'Lithium-Ion Battery', department: 'AE', price: 1250,
    spec: '850 mAh · 3.7 V', category: 'Components',
    description: 'A single-cell rechargeable battery for portable instruments and onboard sensor packages.'
  },
  {
    id: 'ae04', name: 'SAM-M8Q GPS Module', department: 'AE', price: 6400,
    spec: 'Integrated antenna · Qwiic', category: 'Sensors',
    description: 'Record outdoor position and speed for a flight data logger. The onboard antenna keeps the module compact.'
  },
  {
    id: 'ae05', name: 'Barometric Pressure Sensor', department: 'AE', price: 1850,
    spec: 'BMP581 · Qwiic', category: 'Sensors',
    description: 'Measure small air pressure changes and estimate changes in altitude for a model aircraft or weather station.'
  },
  {
    id: 'ae06', name: '9-Axis IMU', department: 'AE', price: 3950,
    spec: 'ICM-20948 · Qwiic', category: 'Sensors', low: true,
    description: 'A gyroscope, accelerometer and magnetometer on one board. Combine their readings to explore motion and orientation.'
  },
  {
    id: 'ce03', name: 'OLED Display', department: 'CE', price: 650,
    spec: '0.91 inch · 128 × 32 pixels', category: 'Components',
    description: 'A compact white-on-black display panel for text, menus or simple graphics in a small embedded system.'
  },
  {
    id: 'ce04', name: 'FTDI USB to Serial', department: 'CE', price: 950,
    spec: 'UART · 3.3 V', category: 'Boards',
    description: 'Connect a computer to a microcontroller serial port for debugging messages or working with a bootloader.'
  },
  {
    id: 'ce05', name: 'USB Logic Analyser', department: 'CE', price: 1550,
    spec: '8 channels · 24 MHz', category: 'Tools',
    description: 'Capture digital signals and inspect the timing of I²C, SPI or UART traffic on a computer.'
  },
  {
    id: 'ce06', name: 'Raspberry Pi Pico', department: 'CE', price: 1600,
    spec: 'RP2040 · Dual-core', category: 'Boards',
    description: 'A small microcontroller board for learning MicroPython or C. Connect buttons and sensors to its GPIO pins.'
  }
];

function findProduct(id) {
  return products.find(product => product.id === id);
}

function priceText(amount) {
  return 'PKR ' + amount.toLocaleString('en-US');
}

function searchProducts(list, query) {
  const clean = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const words = query.trim().split(/\s+/).map(clean);
  return list.filter(p => {
    const text = clean([p.name, p.id, p.department, departments[p.department], p.spec, p.category,
      p.name.replace('Analyser', 'Analyzer'), p.name.replace('Ultrasonic Sensor', 'Distance Sensor'),
      p.id === 'ae03' ? 'LiPo' : ''].join(' '));
    return words.every(word => text.includes(word));
  });
}
