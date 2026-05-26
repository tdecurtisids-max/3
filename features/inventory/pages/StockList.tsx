import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Layout } from '@/components/Layout';
import { useStock } from '@/context/StockContext';

import { Button } from '@/components/ui/button';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@/components/ui/tabs';

import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';

import {
  StockStats,
  StockProductsTable
} from '@/components/stock/StockProductsTable';

import { StockMovementsTable } from '@/components/stock/StockMovementsTable';
import { StockAssignmentsTable } from '@/components/stock/StockAssignmentsTable';
const StockList = () => {

  const {
    products,
    filteredMovements,
    getAssignments,
    loading
  } = useStock();

  const [activeTab, setActiveTab] =
    useState('productos');

  const assignments = getAssignments();

  if (loading) {

    return (

      <Layout>

        <div className="flex items-center justify-center py-20">

          <p className="text-sm text-muted-foreground">
            Cargando stock...
          </p>

        </div>

      </Layout>

    );

  }

  return (

    <Layout>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >

        {/* HEADER */}

        <div className="flex items-center justify-between">

          <div>

            <h1 className="text-2xl font-bold font-mono text-foreground">
              Stock
            </h1>

            <p className="text-sm text-muted-foreground">
              Gestión de materiales
            </p>

          </div>

          <Link to="/stock/nuevo">

            <Button size="sm">

              <Plus className="mr-1 h-4 w-4" />

              Nuevo Producto

            </Button>

          </Link>

        </div>

        {/* STATS */}

        <StockStats products={products} />

        {/* TABS */}

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
        >

          <TabsList>

            <TabsTrigger value="productos">
              Productos
            </TabsTrigger>

            <TabsTrigger value="movimientos">
              Movimientos
            </TabsTrigger>

            <TabsTrigger value="asignados">
              Asignados
            </TabsTrigger>

          </TabsList>

          <TabsContent value="productos">

            <StockProductsTable
              products={products}
            />

          </TabsContent>

          <TabsContent value="movimientos">

            <StockMovementsTable
              movements={filteredMovements}
            />

          </TabsContent>

          <TabsContent value="asignados">

            <StockAssignmentsTable
              assignments={assignments}
            />

          </TabsContent>

        </Tabs>

      </motion.div>

    </Layout>

  );

};

export default StockList;