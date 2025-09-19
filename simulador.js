// Simulador de dispositivos IoT para Biblioteca Inteligente
class IoTSimulator {
    constructor() {
        this.API_URL = 'https://68c711c0442c663bd028b166.mockapi.io';
        this.DEVICES_URL = `${this.API_URL}/devices`;
        this.LOGS_URL = `${this.API_URL}/logs`;
        this.intervalId = null;
        this.activo = false;
    }
    
    // Iniciar simulación
    iniciar(intervalo = 10000) {
        if (this.activo) {
            console.log("El simulador ya está activo");
            return;
        }
        
        console.log("Iniciando simulador de biblioteca...");
        this.activo = true;
        
        // Ejecutar inmediatamente
        this.simular();
        
        // Programar ejecuciones periódicas
        this.intervalId = setInterval(() => {
            this.simular();
        }, intervalo);
    }
    
    // Detener simulación
    detener() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.activo = false;
        console.log("Simulador detenido");
    }
    
    // Función principal de simulación
    async simular() {
        console.log("=== EJECUTANDO SIMULACIÓN ===");
        
        try {
            // Obtener todos los dispositivos
            const response = await fetch(this.DEVICES_URL);
            if (!response.ok) throw new Error('Error al obtener dispositivos');
            const dispositivos = await response.json();
            
            // Simular mesas
            await this.simularMesas(dispositivos);
            
            // Simular sensor de ruido
            await this.simularRuido(dispositivos);
            
            console.log("Simulación completada correctamente");
            
        } catch (error) {
            console.error("Error en simulación:", error);
        }
    }
    
    // Simular mesas de estudio
    async simularMesas(dispositivos) {
        const mesas = dispositivos.filter(d => d.tipo === 'mesa');
        
        if (mesas.length === 0) {
            console.log("No hay mesas para simular");
            return;
        }
        
        for (const mesa of mesas) {
            // 30% de probabilidad de cambio de estado
            if (Math.random() > 0.7) {
                const nuevoEstado = mesa.estado === 'libre' ? 'ocupada' : 'libre';
                
                // Actualizar dispositivo
                const updateResponse = await fetch(`${this.DEVICES_URL}/${mesa.id}`, {
                    method: 'PUT',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({...mesa, estado: nuevoEstado})
                });
                
                if (!updateResponse.ok) throw new Error('Error al actualizar mesa');
                
                // Registrar el cambio
                await fetch(this.LOGS_URL, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        deviceId: mesa.id,
                        tipo: 'estado',
                        valor: nuevoEstado,
                        timestamp: new Date().toISOString()
                    })
                });
                
                console.log(`Mesa ${mesa.nombre} cambió a: ${nuevoEstado}`);
            }
        }
    }
    
    // Simular sensor de ruido
    async simularRuido(dispositivos) {
        const sensores = dispositivos.filter(d => d.tipo === 'ruido');
        
        if (sensores.length === 0) {
            console.log("No hay sensores de ruido para simular");
            return;
        }
        
        const sensor = sensores[0];
        
        // Generar valor de ruido (40-90 dB, ocasionalmente alto)
        let nivelRuido;
        if (Math.random() > 0.8) { // 20% de probabilidad de ruido alto
            nivelRuido = Math.floor(Math.random() * 30) + 70; // 70-100 dB
        } else {
            nivelRuido = Math.floor(Math.random() * 30) + 40; // 40-70 dB
        }
        
        // Registrar medición
        const logResponse = await fetch(this.LOGS_URL, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                deviceId: sensor.id,
                tipo: 'medicion',
                valor: nivelRuido.toString(),
                timestamp: new Date().toISOString()
            })
        });
        
        if (!logResponse.ok) throw new Error('Error al registrar medición de ruido');
        
        console.log(`Sensor de ruido: ${nivelRuido} dB`);
        
        // Mostrar alerta si el ruido es muy alto
        if (nivelRuido > 75) {
            console.warn(`¡ALERTA! Nivel de ruido muy alto: ${nivelRuido} dB`);
        }
    }
}

// Crear instancia global del simulador
window.simuladorBiblioteca = new IoTSimulator();

// Función para iniciar el simulador desde la consola
function iniciarSimulador() {
    window.simuladorBiblioteca.iniciar(10000); // 10 segundos
}

// Función para detener el simulador desde la consola
function detenerSimulador() {
    window.simuladorBiblioteca.detener();
}

console.log("Simulador cargado. Usa:");
console.log("iniciarSimulador() - Para iniciar la simulación");
console.log("detenerSimulador() - Para detener la simulación");