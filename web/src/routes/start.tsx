/**
 * The start page `/` (decision W3-1): the home page (task-107, D107-1) — one card per project, the
 * heading *Projects* and *Add project…*; its body is `home/HomePage.tsx`.
 */
import { createRoute } from '@tanstack/react-router';
import { HomePage } from '../home/HomePage.js';
import { rootRoute } from './root.js';

/** `/`: the home page. */
export const startRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage });
