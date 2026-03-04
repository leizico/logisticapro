import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    const isProduction = mode === 'production';
    
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      
      plugins: [react()],
      
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      
      // ═══════════════════════════════════════════════════════════════
      // OTIMIZAÇÕES DE BUILD PARA PRODUÇÃO
      // ═══════════════════════════════════════════════════════════════
      build: {
        // Diretório de saída
        outDir: 'dist',
        
        // Source maps (desabilitar em produção para reduzir tamanho)
        sourcemap: !isProduction,
        
        // Minificação
        minify: isProduction ? 'terser' : 'esbuild',
        
        // Opções do Terser para minificação agressiva
        terserOptions: isProduction ? {
          compress: {
            drop_console: true,      // Remove console.log
            drop_debugger: true,     // Remove debugger
            pure_funcs: ['console.log', 'console.info', 'console.debug'], // Remove funções específicas
            passes: 2,               // Duas passadas de otimização
          },
          format: {
            comments: false,         // Remove comentários
          },
        } : undefined,
        
        // Tamanho máximo de chunk antes de mostrar warning
        chunkSizeWarningLimit: 1000, // 1000 kB (aumentado de 500)
        
        // Otimizações do Rollup
        rollupOptions: {
          output: {
            // ═══════════════════════════════════════════════════════════
            // CODE SPLITTING ESTRATÉGICO
            // ═══════════════════════════════════════════════════════════
            manualChunks: (id) => {
              // Separar node_modules em chunks específicos
              if (id.includes('node_modules')) {
                
                // React, React-DOM e Scheduler juntos (core)
                if (id.includes('react') || id.includes('react-dom') || id.includes('scheduler')) {
                  return 'vendor-react';
                }
                
                // React Router em chunk separado
                if (id.includes('react-router') || id.includes('router')) {
                  return 'vendor-router';
                }
                
                // Lucide Icons em chunk separado
                if (id.includes('lucide-react')) {
                  return 'vendor-icons';
                }
                
                // Google Generative AI
                if (id.includes('@google/genai') || id.includes('genai')) {
                  return 'vendor-genai';
                }
                
                // Leaflet (mapas)
                if (id.includes('leaflet')) {
                  return 'vendor-maps';
                }
                
                // Outras dependências node_modules (agrupadas)
                // Não retornar nada aqui para evitar circular dependency
                // Deixar o Rollup decidir automaticamente
              }
              
              // Separar componentes grandes por funcionalidade
              if (id.includes('/components/')) {
                
                // Componentes de Dashboard
                if (id.includes('Dashboard') || id.includes('KPI')) {
                  return 'app-dashboard';
                }
                
                // Componentes de Veículos/Frota
                if (id.includes('Vehicle') || id.includes('Fleet') || id.includes('Asset')) {
                  return 'app-vehicles';
                }
                
                // Componentes de Condutores/Motoristas
                if (id.includes('Driver') || id.includes('Conductor')) {
                  return 'app-drivers';
                }
                
                // Componentes de Relatórios
                if (id.includes('Report') || id.includes('Analytics')) {
                  return 'app-reports';
                }
                
                // Componentes de Usuários/Perfis
                if (id.includes('User') || id.includes('Profile')) {
                  return 'app-users';
                }
                
                // Componentes de Multas/Infrações
                if (id.includes('Fine') || id.includes('Infraction')) {
                  return 'app-fines';
                }
                
                // Componentes de Controle/Torre
                if (id.includes('Control') || id.includes('Tower') || id.includes('Movement')) {
                  return 'app-control';
                }
              }
            },
            
            // Nomes de arquivos otimizados
            entryFileNames: 'assets/[name]-[hash].js',
            chunkFileNames: 'assets/[name]-[hash].js',
            assetFileNames: 'assets/[name]-[hash].[ext]',
            
            // Formato do código
            format: 'es',
            
            // Compactar nomes de variáveis
            compact: isProduction,
          },
          
          // Plugins externos (não incluir no bundle)
          external: [],
        },
        
        // Otimizações de CSS
        cssCodeSplit: true,
        cssMinify: isProduction,
        
        // Reportar tamanhos comprimidos
        reportCompressedSize: true,
        
        // Tamanho de chunk para code splitting
        assetsInlineLimit: 4096, // 4kb - Inline assets menores
      },
      
      // ═══════════════════════════════════════════════════════════════
      // OTIMIZAÇÕES GERAIS
      // ═══════════════════════════════════════════════════════════════
      optimizeDeps: {
        include: [
          'react',
          'react-dom',
          'react-router-dom',
          'lucide-react',
        ],
        exclude: [],
      },
      
      // Evitar warnings de circular dependencies
      onwarn(warning, warn) {
        // Ignorar warnings de circular dependencies em node_modules
        if (warning.code === 'CIRCULAR_DEPENDENCY' && warning.message.includes('node_modules')) {
          return;
        }
        warn(warning);
      },
    };
});
