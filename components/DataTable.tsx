'use client';

import React, { useRef, useState, useEffect, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual'; 
import { 
    Table, 
    HeaderGroup, 
    Header, 
    Row, 
    Cell,
    flexRender
} from '@tanstack/react-table';

interface DataTableProps<TData> {
    table: Table<TData>; 
    fetchNextPage: () => void;
    hasMore: boolean;
    isFetching: boolean;
}

const styles: { [key: string]: React.CSSProperties } = {
    outerContainer: { 
        height: '450px',           // ✔ FIXED
        width: '100%', 
        overflow: 'auto', 
        border: '1px solid #ccc',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    },
    table: { 
        borderCollapse: 'collapse', 
        tableLayout: 'fixed',
    },
    th: { 
        padding: '12px 10px', 
        textAlign: 'left', 
        backgroundColor: '#f8f9fa', 
        borderBottom: '2px solid #e9ecef', 
        cursor: 'pointer',
        color: '#495057',
    },
    td: { 
        padding: '10px 10px', 
        borderBottom: '1px solid #e9ecef',
    },
};

export default function DataTable<TData>({ table, fetchNextPage, hasMore, isFetching }: DataTableProps<TData>) {

    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => { setIsMounted(true); }, []);

    const parentRef = useRef<HTMLDivElement>(null);
    const rowCount = table.getRowModel().rows.length;
    const totalTableWidth = table.getTotalSize();

    const virtualizer = useVirtualizer({
        count: rowCount,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 40,
        overscan: 10,
        enabled: isMounted && rowCount >= 0,
    });

    // ✔ FIXED: correct dependency
    const virtualRows = useMemo(
        () => virtualizer.getVirtualItems(),
        [virtualizer, rowCount]
    );

    const totalSize = useMemo(
        () => virtualizer.getTotalSize(),
        [virtualizer, rowCount]
    );

    // Load more when reaching bottom
    const handleScrollDirect = () => {
        if (isFetching || !hasMore || rowCount === 0) return;

        const [lastItem] = [...virtualRows].reverse();
        if (!lastItem) return;

        const fetchThreshold = 10;

        if (lastItem.index >= rowCount - 1 - fetchThreshold) {
            fetchNextPage();
        }
    };

    // ✔ FIXED: remove wrong blank return
    if (!isMounted) {
        return (
            <div ref={parentRef} style={styles.outerContainer}>
                Loading...
            </div>
        );
    }

    return (
        <div ref={parentRef} style={styles.outerContainer} onScroll={handleScrollDirect}>
            <table style={{ ...styles.table, width: `${totalTableWidth}px` }}>
                <thead>
                    {table.getHeaderGroups().map((headerGroup: HeaderGroup<TData>) => (
                        <tr key={headerGroup.id}>
                            {headerGroup.headers.map((header: Header<TData, unknown>) => (
                                <th 
                                    key={header.id}
                                    onClick={header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined}
                                    style={{ 
                                        ...styles.th,
                                        width: `${header.getSize()}px`,
                                    }}
                                >
                                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                    {{ asc: ' ▲', desc: ' ▼' }[header.column.getIsSorted() as string] ?? null}
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>

                <tbody style={{ position: 'relative' }}>
                    
                    <tr style={{ height: totalSize, display: 'block' }}>
                        <td colSpan={table.getAllColumns().length} style={{ padding: 0 }}></td>
                    </tr>

                    {virtualRows.map(virtualRow => {
                        const row: Row<TData> = table.getRowModel().rows[virtualRow.index];

                        return (
                            <tr 
                                key={row.id}
                                data-index={virtualRow.index}
                                ref={(node) => virtualizer.measureElement(node)}
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: `${virtualRow.size}px`,
                                    transform: `translateY(${virtualRow.start}px)`,
                                }}
                            >
                                {row.getVisibleCells().map((cell: Cell<TData, unknown>) => (
                                    <td 
                                        key={cell.id}
                                        style={{ 
                                            ...styles.td,
                                            width: `${cell.column.getSize()}px`,
                                        }}
                                    >
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            {(hasMore || isFetching) && (
                <div style={{ padding: '10px', textAlign: 'center', color: '#007bff' }}>
                    {isFetching ? 'Loading more products...' : 'Scroll down to load more'}
                </div>
            )}
        </div>
    );
}
