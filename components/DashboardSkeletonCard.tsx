'use client'; 

import React from 'react';

const skeletonPulseStyle: React.CSSProperties = {
    animation: 'pulse 1.5s infinite ease-in-out',
    backgroundColor: '#e9ecef', 
    borderRadius: '4px',
    margin: '10px 0',
    overflow: 'hidden',
};

const styles: { [key: string]: React.CSSProperties } = {
  cardContainer: {
    display: 'flex',
    gap: '20px',
    marginTop: '20px',
    flexWrap: 'wrap',
  },
  card: {
    backgroundColor: 'white',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
    minWidth: '200px',
    flex: 1,
  },

  titleLine: {
    ...{ height: '10px', width: '60%', marginBottom: '15px' },
    ...skeletonPulseStyle, 
  },
  valueLine: {
    ...{ height: '30px', width: '90%' },
    ...skeletonPulseStyle, 
  }
};

const SkeletonCard = () => (
    <div style={styles.card}>
        <div style={styles.titleLine}></div>
        <div style={styles.valueLine}></div>
    </div>
);

export default function DashboardSkeletonCard() {
  return (
    <div style={{ padding: '10px' }}>
      <div style={{ ...styles.titleLine, width: '40%', height: '20px', marginBottom: '30px' }}></div>
      
      <div style={styles.cardContainer}>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}