'use client';

import React, { forwardRef } from 'react';
import StudentCard, { StudentRecord } from './studentcard';

interface PrintAreaProps {
  students: StudentRecord[];
}

const PrintArea = forwardRef<HTMLDivElement, PrintAreaProps>(({ students }, ref) => {
  return (
    <div ref={ref} className="printable-area w-full">
      {students.map((student) => (
        <div 
          key={student.id} 
          className="print-layout-container"
        >
          <StudentCard student={student} />
        </div>
      ))}
    </div>
  );
});

PrintArea.displayName = 'PrintArea';

export default PrintArea;