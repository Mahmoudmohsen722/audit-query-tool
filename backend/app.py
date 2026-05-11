"""
Audit Query Tool - Flask REST API Backend
© 2026 Ejada Company | Developed by Mohamed Mohsen
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import ibm_db
import json
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing

# ===== DATABASE CONNECTION =====
DB_CONFIG = {
    'DATABASE': 'RAJHIDB',
    'HOSTNAME': '172.21.161.35',
    'PORT': '50004',
    'PROTOCOL': 'TCPIP',
    'UID': 'support',
    'PWD': 'support@2017'
}

def connect_db():
    """Connect to IBM DB2 database"""
    try:
        conn_string = (
            f"DATABASE={DB_CONFIG['DATABASE']};"
            f"HOSTNAME={DB_CONFIG['HOSTNAME']};"
            f"PORT={DB_CONFIG['PORT']};"
            f"PROTOCOL={DB_CONFIG['PROTOCOL']};"
            f"UID={DB_CONFIG['UID']};"
            f"PWD={DB_CONFIG['PWD']};"
        )
        conn = ibm_db.connect(conn_string, '', '')
        return conn
    except Exception as e:
        return None

def get_row_tag(status_code):
    """Determine row color based on status code"""
    if status_code == 'I000000':
        return 'success'
    elif status_code == 'E999999':
        return 'error'
    elif status_code and (status_code.startswith('E') or status_code == 'I000001'):
        return 'warning'
    else:
        return 'normal'

def build_order_by(sort_column, sort_order, valid_columns):
    """Safely build ORDER BY clause with validation"""
    if not sort_column or sort_column not in valid_columns:
        return "ORDER BY A_PUT_TMSTMP DESC"  # Default sort
    
    order = "ASC" if sort_order and sort_order.upper() == "ASC" else "DESC"
    return f"ORDER BY {sort_column} {order}"

# ===== API ENDPOINTS =====

@app.route('/api/query/cic', methods=['POST'])
def query_cic():
    """Query by CIC"""
    try:
        data = request.get_json()
        cic = data.get('cic', '').strip()
        limit = int(data.get('limit', 100))
        from_date = data.get('from_date')
        to_date = data.get('to_date')
        sort_column = data.get('sort_column', 'A_PUT_TMSTMP')
        sort_order = data.get('sort_order', 'DESC')

        if not cic:
            return jsonify({'error': 'CIC is required'}), 400

        conn = connect_db()
        if not conn:
            return jsonify({'error': 'Database connection failed'}), 500

        # Build date condition
        date_condition = ""
        if from_date and to_date:
            date_condition = f"AND A_PUT_TMSTMP > '{from_date}' AND A_PUT_TMSTMP < '{to_date}'"
        elif from_date:
            date_condition = f"AND A_PUT_TMSTMP > '{from_date}'"
        elif to_date:
            date_condition = f"AND A_PUT_TMSTMP < '{to_date}'"

        # Valid columns for sorting
        valid_columns = ['A_RQ_UID', 'A_SC_ID', 'A_FUN_ID', 'A_FLOW_ID', 'A_PUT_TMSTMP', 
                        'A_TMSTMP_4', 'A_STATUS_CODE_TO_AUDIT', 'A_RJCTN_RSN', 'A_CIC']
        
        # Build safe ORDER BY clause
        order_by = build_order_by(sort_column, sort_order, valid_columns)

        query = f"""
        SELECT A_RQ_UID, A_SC_ID, A_FUN_ID, A_FLOW_ID, A_PUT_TMSTMP, A_TMSTMP_4,
               (A_TMSTMP_4 - A_TMSTMP_1) AS Execution_Time,
               A_STATUS_CODE_TO_AUDIT, A_RJCTN_RSN, A_CIC,
               A_USR_DFN_7, A_USR_DFN_1, A_USR_DFN_2,
               A_USR_DFN_3, A_USR_DFN_4, A_USR_DFN_5, A_USR_DFN_6
        FROM RGAUDIT.EAI_AUDIT
        WHERE A_CIC = LPAD('{cic}', 16, '0')
        {date_condition}
        {order_by}
        FETCH FIRST {limit} ROWS ONLY
        """

        stmt = ibm_db.exec_immediate(conn, query)
        
        # Get column names
        col_count = ibm_db.num_fields(stmt)
        headers = [ibm_db.field_name(stmt, i) for i in range(col_count)]

        # Fetch data
        all_data = []
        row = ibm_db.fetch_tuple(stmt)
        
        while row:
            values = [None if val is None else str(val) for val in row]
            all_data.append(values)
            row = ibm_db.fetch_tuple(stmt)

        ibm_db.close(conn)

        # Calculate stats
        success_count = sum(1 for v in all_data if len(v) > 7 and v[7] == 'I000000')
        error_count = sum(1 for v in all_data if len(v) > 7 and v[7] == 'E999999')
        warning_count = sum(1 for v in all_data if len(v) > 7 and v[7] and v[7].startswith('E'))

        return jsonify({
            'success': True,
            'data': all_data,
            'headers': headers,
            'stats': {
                'total': len(all_data),
                'success': success_count,
                'error': error_count,
                'warning': warning_count
            }
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/query/flow_ids', methods=['POST'])
def query_flow_ids():
    """Query by Flow IDs"""
    try:
        data = request.get_json()
        flow_ids_text = data.get('flow_ids', '').strip()
        limit = int(data.get('limit', 100))
        from_date = data.get('from_date')
        to_date = data.get('to_date')
        sort_column = data.get('sort_column', 'A_PUT_TMSTMP')
        sort_order = data.get('sort_order', 'DESC')

        if not flow_ids_text:
            return jsonify({'error': 'Flow IDs are required'}), 400

        # Format Flow IDs
        flow_ids_list = [f"'{fid.strip()}'" for fid in flow_ids_text.split(",")]
        flow_ids_sql = ",".join(flow_ids_list)

        conn = connect_db()
        if not conn:
            return jsonify({'error': 'Database connection failed'}), 500

        # Build date condition
        date_condition = ""
        if from_date and to_date:
            date_condition = f"AND A_PUT_TMSTMP > '{from_date}' AND A_PUT_TMSTMP < '{to_date}'"
        elif from_date:
            date_condition = f"AND A_PUT_TMSTMP > '{from_date}'"
        elif to_date:
            date_condition = f"AND A_PUT_TMSTMP < '{to_date}'"

        # Valid columns for sorting
        valid_columns = ['A_RQ_UID', 'A_SC_ID', 'A_FUN_ID', 'A_FLOW_ID', 'A_PUT_TMSTMP', 
                        'A_TMSTMP_X', 'A_TMSTMP_4', 'A_STATUS_CODE_TO_AUDIT', 'A_RJCTN_RSN', 
                        'A_CIC', 'A_BINDING_TYPE']
        
        # Build safe ORDER BY clause
        order_by = build_order_by(sort_column, sort_order, valid_columns)

        query = f"""
        SELECT A_RQ_UID, A_SC_ID, A_FUN_ID, A_FLOW_ID, A_PUT_TMSTMP, A_TMSTMP_X, A_TMSTMP_4,
               (A_TMSTMP_4 - A_TMSTMP_1) AS Execution_Time,
               A_STATUS_CODE_TO_AUDIT, A_RJCTN_RSN, A_CIC, A_USR_DFN_7, A_USR_DFN_1,
               A_USR_DFN_2, A_USR_DFN_3, A_USR_DFN_4, A_USR_DFN_5, A_USR_DFN_6, A_BINDING_TYPE
        FROM RGAUDIT.EAI_AUDIT
        WHERE A_FLOW_ID IN ({flow_ids_sql})
        {date_condition}
        {order_by}
        FETCH FIRST {limit} ROWS ONLY
        """

        stmt = ibm_db.exec_immediate(conn, query)
        
        col_count = ibm_db.num_fields(stmt)
        headers = [ibm_db.field_name(stmt, i) for i in range(col_count)]

        all_data = []
        row = ibm_db.fetch_tuple(stmt)
        
        while row:
            values = [None if val is None else str(val) for val in row]
            all_data.append(values)
            row = ibm_db.fetch_tuple(stmt)

        ibm_db.close(conn)

        success_count = sum(1 for v in all_data if len(v) > 8 and v[8] == 'I000000')
        error_count = sum(1 for v in all_data if len(v) > 8 and v[8] == 'E999999')
        warning_count = sum(1 for v in all_data if len(v) > 8 and v[8] and v[8].startswith('E'))

        return jsonify({
            'success': True,
            'data': all_data,
            'headers': headers,
            'stats': {
                'total': len(all_data),
                'success': success_count,
                'error': error_count,
                'warning': warning_count
            }
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/query/request_id', methods=['POST'])
def query_request_id():
    """Query by Request ID"""
    try:
        data = request.get_json()
        req_id_text = data.get('request_id', '').strip()
        limit = int(data.get('limit', 100))
        from_date = data.get('from_date')
        to_date = data.get('to_date')
        sort_column = data.get('sort_column', 'MD_CREATION_TMSTMP')
        sort_order = data.get('sort_order', 'DESC')

        if not req_id_text:
            return jsonify({'error': 'Request ID is required'}), 400

        req_id_list = [f"'{rid.strip()}'" for rid in req_id_text.split(",")]
        req_id_sql = ",".join(req_id_list)

        conn = connect_db()
        if not conn:
            return jsonify({'error': 'Database connection failed'}), 500

        date_condition = ""
        if from_date and to_date:
            date_condition = f"AND MD_CREATION_TMSTMP > '{from_date}' AND MD_CREATION_TMSTMP < '{to_date}'"
        elif from_date:
            date_condition = f"AND MD_CREATION_TMSTMP > '{from_date}'"
        elif to_date:
            date_condition = f"AND MD_CREATION_TMSTMP < '{to_date}'"

        # Valid columns for sorting
        valid_columns = ['MD_SRVR_ID', 'MD_TERMINAL_DESC', 'MD_CHNL_ID', 'MD_FLOW_ID', 
                        'MD_FUN_ID', 'A_CIC', 'MD_MSG_TP', 'MD_CREATION_TMSTMP', 
                        'MD_SVC_PRVDR_ID', 'MD_REQUEST_ID']
        
        # Build safe ORDER BY clause
        order_by = build_order_by(sort_column, sort_order, valid_columns)

        query = f"""
        SELECT MD_SRVR_ID, MD_TERMINAL_DESC, MD_CHNL_ID, MD_FLOW_ID, MD_FUN_ID, A_CIC, MD_MSG_TP,
               MD_CREATION_TMSTMP, MD_MSG_DATA, MD_SVC_PRVDR_ID, MD_REQUEST_ID
        FROM RGAUDIT.EAI_DUMP LEFT JOIN RGAUDIT.EAI_AUDIT ON MD_MSG_ID = A_MSG_ID
        WHERE MD_REQUEST_ID IN ({req_id_sql})
        {date_condition}
        {order_by}
        FETCH FIRST {limit} ROWS ONLY
        """

        stmt = ibm_db.exec_immediate(conn, query)
        
        col_count = ibm_db.num_fields(stmt)
        headers = [ibm_db.field_name(stmt, i) for i in range(col_count)]

        all_data = []
        row = ibm_db.fetch_tuple(stmt)
        
        while row:
            values = [None if val is None else str(val) for val in row]
            all_data.append(values)
            row = ibm_db.fetch_tuple(stmt)

        ibm_db.close(conn)

        return jsonify({
            'success': True,
            'data': all_data,
            'headers': headers,
            'stats': {
                'total': len(all_data),
                'success': 0,
                'error': 0,
                'warning': 0
            }
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    try:
        conn = connect_db()
        if conn:
            ibm_db.close(conn)
            return jsonify({'status': 'healthy', 'database': 'connected'})
        else:
            return jsonify({'status': 'healthy', 'database': 'disconnected'}), 503
    except:
        return jsonify({'status': 'unhealthy', 'database': 'error'}), 503

@app.route('/', methods=['GET'])
def home():
    """API documentation"""
    return jsonify({
        'name': 'Audit Query Tool API',
        'version': '1.0.0',
        'endpoints': {
            'POST /api/query/cic': 'Query by CIC',
            'POST /api/query/flow_ids': 'Query by Flow IDs',
            'POST /api/query/request_id': 'Query by Request ID',
            'GET /api/health': 'Health check'
        }
    })

if __name__ == '__main__':
    # For development
    app.run(debug=False, host='0.0.0.0', port=5000)
