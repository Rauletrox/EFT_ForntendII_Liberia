import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { crearStore } from '../store/index.js';

/** Renderiza con Redux (store limpio) + Router en memoria en la ruta indicada. */
export function renderConProviders(ui, { ruta = '/', store = crearStore() } = {}) {
  return { store, ...render(<Provider store={store}><MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter></Provider>) };
}
