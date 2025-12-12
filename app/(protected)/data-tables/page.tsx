'use client';

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from '@/app/hooks/useDebounce';
import DataTable from '@/components/DataTable'; 
import { 
    createColumnHelper, 
    useReactTable, 
    getCoreRowModel,
    SortingState 
} from '@tanstack/react-table';

interface Product {
    id: number;
    name: string;
    category: string;
    price: number;
    stock: number;
    created_at: string;
}

interface Meta {
    totalRows: number;
    currentPage: number;
    pageSize: number;
    totalPages: number;
}

interface TableData {
    data: Product[];
    meta: Meta;
}

const exportToCSV = (data: Product[], filename: string = 'products_data') => {
    if (!data || data.length === 0) {
        alert("No data to export!");
        return;
    }

    const headers = Object.keys(data[0]);
    
    const csvRows = data.map(row => 
        headers.map(fieldName => {
            const value = (row as any)[fieldName];
            if (typeof value === 'string' && value.includes(',')) {
                return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
        }).join(',')
    );

    const csvContent = [
        headers.join(','),
        ...csvRows
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `${filename}_${new Date().toISOString().slice(0, 10)}.csv`);
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};


const fetchProducts = async ({ sortBy, sortOrder, search, limit, offset }: {
    sortBy: string;
    sortOrder: 'asc' | 'desc';
    search: string;
    limit: number; 
    offset: number; 
}): Promise<TableData> => {
    
    const params = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
        sortBy,
        sortOrder,
        search,
    });

    const response = await fetch(`/api/data-table?${params.toString()}`);
    if (!response.ok) {
        throw new Error('Failed to fetch data table');
    }
    return response.json();
};

const columnHelper = createColumnHelper<Product>();

const columns = [
    columnHelper.accessor('id', {
        header: () => 'ID',
        cell: info => info.getValue(),
        enableSorting: true, 
        size: 80, 
        minSize: 50,
        maxSize: 100,
    }),
    columnHelper.accessor('name', {
        header: () => 'Name',
        cell: info => info.getValue(),
        enableSorting: true,
        size: 300, 
        minSize: 150,
        maxSize: 400,
    }),
    columnHelper.accessor('category', {
        header: () => 'Category',
        cell: info => info.getValue(),
        enableSorting: true,
        size: 150, 
        minSize: 100,
        maxSize: 250,
    }),
    columnHelper.accessor('price', {
        header: () => 'Price',
        cell: info => parseFloat(info.getValue() as unknown as string).toFixed(2),
        enableSorting: true,
        size: 120, 
        minSize: 80,
        maxSize: 150,
    }),
    columnHelper.accessor('stock', {
        header: () => 'Stock',
        cell: info => info.getValue(),
        enableSorting: true,
        size: 120, 
        minSize: 80,
        maxSize: 150,
    }),
];


const INITIAL_PAGE_SIZE = 10;

export default function AdvancedDataTablePage() {
    
    const [fetchedProducts, setFetchedProducts] = useState<Product[]>([]);
    const [meta, setMeta] = useState<Meta | undefined>(undefined);
    const [offset, setOffset] = useState(0); 
    const [canFetchMore, setCanFetchMore] = useState(true);

    const [sorting, setSorting] = useState<SortingState>([
        { id: 'id', desc: true }
    ]);
    

    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500); 

    const [resetKey, setResetKey] = useState(0);


    useEffect(() => {
        setResetKey(prev => prev + 1);
        setOffset(0);
        setFetchedProducts([]); 
        setCanFetchMore(true);
    }, [sorting, debouncedSearchTerm]);


    const { data, isLoading, isError, isFetching } = useQuery<TableData>({
        queryKey: ['products', sorting, debouncedSearchTerm, resetKey],
        
        queryFn: async () => {
            const currentSortBy = sorting[0]?.id || 'id';
            const currentSortOrder = sorting[0]?.desc ? 'desc' : 'asc';
            
            const result = await fetchProducts({ 
                sortBy: currentSortBy, 
                sortOrder: currentSortOrder, 
                search: debouncedSearchTerm,
                limit: INITIAL_PAGE_SIZE,
                offset: 0 
            });
            
            setFetchedProducts(result.data);
            setMeta(result.meta);
            setCanFetchMore(result.data.length === INITIAL_PAGE_SIZE);
            setOffset(INITIAL_PAGE_SIZE); 
            
            return result;
        },
        staleTime: 60000, 
        placeholderData: (previousData) => previousData,
    });


    const fetchNextPage = async () => {
        if (!canFetchMore || isFetching || isLoading) return;

        const currentSortBy = sorting[0]?.id || 'id';
        const currentSortOrder = sorting[0]?.desc ? 'desc' : 'asc';
        
        const result = await fetchProducts({ 
            sortBy: currentSortBy, 
            sortOrder: currentSortOrder, 
            search: debouncedSearchTerm,
            limit: INITIAL_PAGE_SIZE,
            offset: offset 
        });

        if (result.data.length === 0) {
            setCanFetchMore(false);
        } else {
            setFetchedProducts(prev => [...prev, ...result.data]);
            setOffset(prev => prev + INITIAL_PAGE_SIZE);
            
            if (result.data.length < INITIAL_PAGE_SIZE) {
                setCanFetchMore(false);
            }
        }
    };
    
    const products = fetchedProducts;
    
    if (isError) return <div>Error fetching data!</div>;
    
    const table = useReactTable<Product>({
        data: products,
        columns,
        getCoreRowModel: getCoreRowModel(),
        onSortingChange: setSorting,
        state: { sorting },
        manualSorting: true, 
    });
    
    const displayLoading = isFetching || isLoading;

    return (
        <div style={styles.container}>
            <h1> Advanced Data Table (Virtualized)</h1>
            
            <div style={styles.controlsContainer}>
                <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={styles.searchInput}
                />
                
                <button 
                    onClick={() => exportToCSV(products, 'product_list')}
                    style={styles.exportButton}
                    disabled={products.length === 0}
                >
                    ⬇️ Export to CSV ({products.length} Rows)
                </button>
            </div>


            {(displayLoading && products.length === 0) && <div style={styles.loading}>Loading Initial Data...</div>}
            
            <DataTable 
                table={table} 
                fetchNextPage={fetchNextPage} 
                hasMore={canFetchMore}
                isFetching={displayLoading}
            /> 

            {meta && (
                <p style={{ marginTop: '20px', color: '#555' }}>
                    Total Products Available (Server Count): **{meta.totalRows}** | Rows Currently Displayed: **{products.length}**
                </p>
            )}
            
            <p style={{marginTop: '20px'}}>
                **Progress:** Export button added.
            </p>
        </div>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    container: { padding: '20px' },
    loading: { color: '#007bff', margin: '10px 0' },
    controlsContainer: { display: 'flex', gap: '20px', marginBottom: '20px', alignItems: 'center' }, // NEW
    searchInput: { padding: '10px', width: '300px', borderRadius: '4px', border: '1px solid #ccc' },
    exportButton: {
        padding: '10px 15px',
        backgroundColor: '#28a745',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background-color 0.2s',
    },
};