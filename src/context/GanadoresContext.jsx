import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer
} from 'react';
import { apiRequest, mensajeErrorConexion } from '../services/api';

const contextoInicial = {
  ganadores: [],
  error: ''
};

function reducerGanadores(estado, accion) {
  switch (accion.tipo) {
    case 'ganadores/cargados':
      return { ...estado, ganadores: accion.ganadores, error: '' };

    case 'ganador/registrado':
      return {
        ...estado,
        ganadores: [
          ...estado.ganadores.filter(
            (cliente) => Number(cliente.id) !== Number(accion.cliente.id)
          ),
          accion.cliente
        ],
        error: ''
      };

    case 'error':
      return { ...estado, error: accion.mensaje };

    default:
      return estado;
  }
}

const GanadoresContext = createContext(null);

export function GanadoresProvider({ children }) {
  const [estado, dispatch] = useReducer(reducerGanadores, contextoInicial);

  useEffect(() => {
    let activo = true;
    let temporizador;
    let controlador;

    const consultarGanadores = async () => {
      controlador = new AbortController();

      try {
        const ganadores = await apiRequest('clientes', {
          query: { ganadores: 1 },
          signal: controlador.signal
        });

        if (activo) {
          dispatch({ tipo: 'ganadores/cargados', ganadores });
        }
      } catch (fallo) {
        if (activo && fallo.name !== 'AbortError') {
          dispatch({
            tipo: 'error',
            mensaje: mensajeErrorConexion(fallo)
          });
        }
      } finally {
        if (activo) {
          temporizador = window.setTimeout(consultarGanadores, 5000);
        }
      }
    };

    consultarGanadores();

    return () => {
      activo = false;
      controlador?.abort();
      window.clearTimeout(temporizador);
    };
  }, []);

  const registrarGanador = useCallback((cliente) => {
    dispatch({ tipo: 'ganador/registrado', cliente });
  }, []);

  const valor = useMemo(
    () => ({ ...estado, registrarGanador }),
    [estado, registrarGanador]
  );

  return (
    <GanadoresContext.Provider value={valor}>
      {children}
    </GanadoresContext.Provider>
  );
}

export function useGanadores() {
  const contexto = useContext(GanadoresContext);

  if (!contexto) {
    throw new Error('useGanadores debe usarse dentro de GanadoresProvider.');
  }

  return contexto;
}